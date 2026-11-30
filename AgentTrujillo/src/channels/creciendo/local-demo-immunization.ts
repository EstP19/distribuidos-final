import { z } from "zod";
import type { SupabaseBearerToken } from "../../../agent/lib/supabase/types.ts";
import type { RuntimeConfig } from "../../../agent/lib/config/env.ts";
import { createRequestSupabaseClient } from "../../../agent/lib/supabase/request-client.ts";
import { addCalendarInterval } from "../../clinical/immunization/calendar.ts";
import { calendarIntervalSchema } from "../../clinical/immunization/schemas.ts";
import { classifyDoseStatus } from "../../clinical/immunization/status.ts";
import { createClinicalPackageRepository } from "../../persistence/supabase/clinical-package-repository.ts";
import { approvalMatches, exactCandidate } from "../../clinical/governance/package-resolver.ts";
import type { ImmunizationStatusResolver } from "./routes/immunization-status.ts";

export const demoEmail = "demo-local-web@example.com";

const scheduleId = "60000000-0000-4000-8000-000000009011";
const ruleSchema = z.object({
  rule_code: z.string(),
  rule_kind: z.string(),
  series_code: z.string(),
  dose_code: z.string(),
  dose_number: z.number().int(),
  target_age_interval: calendarIntervalSchema.nullable(),
  target_age_until_interval: calendarIntervalSchema.nullable(),
  contraindication_review_required: z.boolean(),
  eligibility_criteria: z.object({ scope: z.string().optional() }),
});

export function createLocalDemoImmunizationResolver(config: RuntimeConfig, bearerToken: SupabaseBearerToken): ImmunizationStatusResolver | undefined {
  if (config.appEnv !== "development" || config.supabaseUrl !== "http://127.0.0.1:54321"
    || process.env.CRECIENDO_LOCAL_DEMO !== "1") return undefined;

  const client = createRequestSupabaseClient({ config, accessToken: bearerToken });
  const repository = createClinicalPackageRepository(client);

  return {
    async evaluate({ scope, country, asOfDate, signal }) {
      if (country !== "CO" || signal.aborted) return null;
      const { data: account, error: authError } = await client.auth.getUser(bearerToken);
      if (authError || account.user?.id !== scope.actorUserId || account.user.email !== demoEmail) return null;
      const query = { domain: "immunization" as const, countryCode: "CO" as const, locale: "es-CO" as const, referenceDate: asOfDate, artifactSchemaVersion: "1" };
      const [child, facts, schedule, ruleRows, candidates] = await Promise.all([
        client.from("children").select("date_of_birth").eq("id", scope.childId).eq("care_space_id", scope.careSpaceId).eq("status", "active").abortSignal(signal).maybeSingle(),
        client.from("vaccine_administrations").select("id").eq("child_id", scope.childId).eq("care_space_id", scope.careSpaceId)
          .eq("confirmation_status", "confirmed").limit(1).abortSignal(signal),
        client.from("immunization_schedules").select("rule_pack_id,version,effective_from,effective_until").eq("id", scheduleId).eq("status", "active").eq("country_code", "CO").abortSignal(signal).maybeSingle(),
        client.from("immunization_rules").select("rule_code,rule_kind,series_code,dose_code,dose_number,target_age_interval,target_age_until_interval,contraindication_review_required,eligibility_criteria").eq("schedule_id", scheduleId).eq("rule_kind", "routine").order("rule_code").abortSignal(signal),
        repository.findCandidates(query, signal),
      ]);
      if (signal.aborted || child.error || facts.error || schedule.error || ruleRows.error || !child.data || !schedule.data) return null;
      // The age comparison applies when the synthetic profile has no confirmed doses.
      if (facts.data.length !== 0 || asOfDate < schedule.data.effective_from || (schedule.data.effective_until && asOfDate > schedule.data.effective_until)) return null;
      const activeSchedule = schedule.data;
      const matching = candidates.filter(candidate => candidate.pack.id === activeSchedule.rule_pack_id
        && candidate.pack.version === activeSchedule.version && exactCandidate(candidate, query)
        && candidate.approval && approvalMatches(candidate.approval, candidate));
      const rules = z.array(ruleSchema).min(1).max(48).safeParse(ruleRows.data);
      if (matching.length !== 1 || !rules.success) return null;
      const release = matching[0];
      const dateOfBirth = child.data.date_of_birth;
      const reviewedSources = release.sources.filter(source => source.status === "approved");
      if (reviewedSources.length === 0 || reviewedSources.length !== release.sources.length) return null;
      const sources = reviewedSources.map(source => ({
        label: source.title.normalize("NFKC").slice(0, 160),
        referenceCode: source.sourceId ?? source.id ?? source.artifactSha256,
        sourceDigest: source.artifactSha256,
      }));
      return {
        evidenceState: "confirmed_only",
        package: { country, packageId: release.pack.id, packageVersion: release.pack.version, algorithmId: release.algorithm.identity.key, releaseStatus: "active", sourceReferences: sources },
        assessments: rules.data.map(rule => {
          const dueFrom = rule.target_age_interval ? addCalendarInterval(dateOfBirth, rule.target_age_interval) : null;
          const dueUntil = rule.target_age_until_interval ? addCalendarInterval(dateOfBirth, rule.target_age_until_interval) : null;
          const result = classifyDoseStatus({ asOfDate, dueFrom, dueUntil, reviewRequired: rule.rule_kind !== "routine" || rule.contraindication_review_required || rule.eligibility_criteria.scope !== "routine_poster_age_only" });
          return { ruleCode: rule.rule_code, seriesCode: rule.series_code, doseCode: rule.dose_code, doseNumber: rule.dose_number,
            status: result.status, reasonCode: result.reasonCode, dueFrom, dueUntil, matchedAdministrationIds: [] };
        }),
      };
    },
  };
}
