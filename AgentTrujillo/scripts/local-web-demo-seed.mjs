import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { randomUUID, createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const demoImage = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=", "base64");
const demoSha = createHash("sha256").update(demoImage).digest("hex");
const demoFileName = "demo-local-validado.png";

function localSql(sql) {
  if (process.env.DOCKER_HOST || process.env.DOCKER_CONTEXT) throw new Error("Selecciona el Docker Desktop local sin variables de contexto.");
  const endpoint = execFileSync("docker", ["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"], { encoding: "utf8", windowsHide: true }).trim();
  if (!endpoint.startsWith("npipe:") && !endpoint.startsWith("unix:")) throw new Error("La demo requiere un socket Docker local.");
  return execFileSync("docker", ["exec", "-i", "supabase_db_" + localProject, "psql", "-X", "-U", "postgres", "-d", "postgres", "-Atq", "-v", "ON_ERROR_STOP=1"], { input: sql, encoding: "utf8", windowsHide: true });
}

async function agentRequest(path, accessToken, headers = {}, body = undefined, method = "GET") {
  const response = await fetch(agentUrl + "/creciendo/v1/" + path, {
    method, headers: { Authorization: "Bearer " + accessToken, ...headers }, body,
    redirect: "error", signal: AbortSignal.timeout(12_000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(`${method} ${path} devolvió HTTP ${response.status} ${data.code ?? ""} ${data.diagnosticCode ?? ""}`);
  return data;
}

async function prepareDemo(accessToken, profile) {
  const childId = profile.childId;
  if (!/^[a-f0-9-]{36}$/u.test(childId ?? "")) throw new Error("No se obtuvo el perfil sintético.");
  localSql(readFileSync(new URL("./local-web-demo-catalog.sql", import.meta.url), "utf8"));
  const json = { "Content-Type": "application/json" };
  const context = await agentRequest("child-context", accessToken, json, JSON.stringify({
    version: "creciendo.channel.v1", childId, nonce: randomUUID(),
    capabilities: { channelVersions: ["creciendo.channel.v1"], eventVersions: ["creciendo.channel-event.v1"], widgetVersions: [], ndjson: true },
  }), "POST");
  const scoped = { "X-Child-Context": context.childContextToken };
  for (const [measurementType, unit, measurementMethod, values] of [
    ["weight", "kg", "digital_scale", ["4.3", "6.4", "7.6"]],
    ["recumbent_length", "cm", "length_board", ["53", "62", "68"]],
    ["head_circumference", "cm", "tape_measure", ["36", "41", "44"]],
  ]) {
    for (const [index, value] of values.entries()) {
      const occurredAt = ["2026-04-10", "2026-07-10", "2026-10-10"][index] + "T15:00:00Z";
      await agentRequest("anthropometry", accessToken, { ...scoped, ...json, "Idempotency-Key": `local-demo-${measurementType}-${index}-v1` },
        JSON.stringify({ version: "creciendo.anthropometry.v1", confirmed: true, measurement: { measurementType, unit, value, occurredAt, measurementMethod } }), "POST");
    }
  }

  const docs = await agentRequest("documents", accessToken, scoped);
  let file = docs.documents.find(doc => doc.displayName === demoFileName && doc.sha256 === demoSha
    && (doc.lifecycle === "uploaded" || doc.lifecycle === "active"));
  if (!file) {
    const idempotencyKey = "document-upload-" + demoSha.slice(0, 16);
    const { ticket } = await agentRequest("documents/upload-ticket", accessToken, { ...scoped, ...json, "Idempotency-Key": idempotencyKey },
      JSON.stringify({ purpose: "clinical_attachment", fileName: demoFileName, declaredMimeType: "image/png", sizeBytes: demoImage.length,
        checksum: { algorithm: "sha256", value: demoSha }, consent: { granted: true, purpose: "document_upload" }, retentionClass: "child_record", idempotencyKey }), "POST");
    const url = new URL(ticket.uploadUrl);
    if (url.origin !== agentUrl || url.pathname !== "/creciendo/v1/documents/upload") throw new Error("La URL de carga no pertenece a Agent local.");
    const result = await agentRequest("documents/upload" + url.search, accessToken, { ...scoped, ...ticket.requiredHeaders, "Content-Length": String(demoImage.length) }, demoImage, "PUT");
    file = { id: result.documentId };
  }
  if (!/^[a-f0-9-]{36}$/u.test(file.id ?? "")) throw new Error("No se pudo preparar el adjunto sintético.");

  // Only the fixed, generated PNG admitted by the checksum-verifying upload route qualifies.
  const eligible = localSql(`
    update public.documents d set storage_status='active', processing_status='clean'
    where d.id='${file.id}'::uuid and d.child_id='${childId}'::uuid
      and d.original_filename='demo-local-validado.png' and d.purpose='clinical_attachment'
      and d.sha256='${demoSha}' and d.size_bytes=${demoImage.length}
      and d.detected_mime_type='image/png' and d.deleted_at is null
      and d.storage_status in ('uploaded','active') and d.processing_status in ('pending','clean')
      and d.uploaded_by=(select id from auth.users where email='demo-local-web@example.com')
      and exists(select 1 from storage.objects o where o.bucket_id=d.bucket_id and o.name=d.object_path)
    returning 1;`).trim();
  if (eligible !== "1") throw new Error("El adjunto no coincide con los bytes de la imagen sintética.");

  const [growth, projection] = await Promise.all([
    agentRequest("anthropometry/growth", accessToken, scoped),
    agentRequest("immunization/status", accessToken, scoped),
  ]);
  const ticketKey = "local-demo-download-" + randomUUID();
  const download = await agentRequest("documents/download-ticket", accessToken, { ...scoped, ...json, "Idempotency-Key": ticketKey },
    JSON.stringify({ documentId: file.id, purpose: "clinical_attachment", idempotencyKey: ticketKey }), "POST");
  const url = new URL(download.ticket.downloadUrl);
  if (url.origin !== "http://127.0.0.1:54321") throw new Error("El enlace firmado no pertenece a Supabase local.");
  const downloaded = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(12_000) });
  const verified = downloaded.ok && demoImage.equals(Buffer.from(await downloaded.arrayBuffer()));
  const upcoming = projection.assessments?.filter(row => row.status === "upcoming").length ?? 0;
  const points = growth.points?.length ?? 0;
  console.log(`Crecimiento: ${growth.status} (${points} evaluaciones). Vacunas: ${projection.status} (${upcoming} fechas próximas). Archivo: ${verified ? "descarga verificada" : "descarga fallida"}.`);
  if (growth.status !== "ready" || points < 9 || projection.status !== "ready" || !verified) throw new Error("La verificación de demo no pasó.");

}

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const supabaseCli = fileURLToPath(new URL("../node_modules/supabase/dist/supabase.js", import.meta.url));
const supabaseWorkdir = process.env.CRECIENDO_LOCAL_SUPABASE_WORKDIR ?? repoRoot;
const localProject = /^project_id\s*=\s*"([a-z0-9-]+)"\s*$/mu.exec(readFileSync(join(supabaseWorkdir, "supabase", "config.toml"), "utf8"))?.[1];
if (!localProject) throw new Error("Proyecto Supabase local inválido.");
const agentUrl = "http://127.0.0.1:3000";

// These credentials belong to a disposable account in the local demo database.
const email = "demo-local-web@example.com";
const password = "Creciendo-demo-local-2026";
const idempotencyKey = "temporal-browser-fixture-2026-11";

function readLocalSupabase() {
  let status;
  try {
    status = JSON.parse(execFileSync(process.execPath, [supabaseCli, "status", "--workdir", supabaseWorkdir, "-o", "json"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 20_000,
      windowsHide: true,
    }));
  } catch {
    throw new Error("No se encontró Supabase local. Ejecuta npm ci y npx supabase start en AgentTrujillo.");
  }

  const localUrl = new URL(status.API_URL);
  if (localUrl.origin !== "http://127.0.0.1:54321" || localUrl.href !== localUrl.origin + "/" || !status.ANON_KEY) {
    throw new Error("La carga de datos requiere Supabase en http://127.0.0.1:54321.");
  }
  return { url: localUrl.origin, key: status.ANON_KEY };
}

function postJson(url, headers, body) {
  return fetch(url, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
}

async function signInOrCreate(supabase) {
  const authUrl = supabase.url + "/auth/v1";
  const headers = { apikey: supabase.key };
  const credentials = { email, password };
  let response = await postJson(authUrl + "/token?grant_type=password", headers, credentials);
  if (response.status === 400) {
    response = await postJson(authUrl + "/signup", headers, {
      ...credentials,
      data: { full_name: "Tutor de prueba", locale: "es-CO" },
    });
  }
  if (!response.ok) {
    throw new Error("Supabase local no entregó una sesión (HTTP " + response.status + ").");
  }

  const { access_token: accessToken } = await response.json();
  if (!accessToken) {
    throw new Error("Supabase local requiere confirmar el correo para este proyecto.");
  }
  return accessToken;
}

async function seedDemo() {
  const accessToken = await signInOrCreate(readLocalSupabase());
  const response = await postJson(agentUrl + "/creciendo/v1/onboarding", {
    Authorization: "Bearer " + accessToken,
    "Idempotency-Key": idempotencyKey,
  }, {
    contractVersion: "onboarding.v1",
    idempotencyKey,
    careSpace: { name: "Familia de prueba" },
    child: {
      givenNames: "Demo",
      familyNames: "Local",
      preferredName: "Demo",
      birthDate: "2026-03-10",
      referenceSex: "female",
      countryOfCare: "CO",
      timezone: "America/Bogota",
      isPremature: false,
      gestationalAgeWeeks: null,
      birthWeightGrams: 3200,
      allergies: [],
    },
    guardianRelationship: "guardian",
    privacyConsentAccepted: true,
  });

  if (!response.ok) {
    throw new Error("Agent local no pudo preparar el perfil de demo (HTTP " + response.status + ").");
  }
  await prepareDemo(accessToken, await response.json());
  console.log("Perfil, mediciones y adjunto sintéticos listos.");
  console.log("Correo de prueba: " + email);
  console.log("Contraseña de prueba: " + password);
}

seedDemo().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
