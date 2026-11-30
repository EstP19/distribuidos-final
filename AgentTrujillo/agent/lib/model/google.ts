import { createGoogle } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

import type { RuntimeConfig } from "../config/env";

export const PRIMARY_GOOGLE_MODEL_ID = "gemini-3.6-flash" as const;
export type PrimaryGoogleModelId = typeof PRIMARY_GOOGLE_MODEL_ID;

export function createPrimaryGoogleModel(config: RuntimeConfig): LanguageModel {
  const localCompose = config.appEnv === "development" && Boolean(process.env.CRECIENDO_COMPOSE_ROLE);
  const provider = createGoogle({
    apiKey: config.googleApiKey,
    ...(localCompose ? {
      fetch: async () => Response.json({ error: { message: "Local Compose model provider unavailable" } }, { status: 501 }),
    } : {}),
  });

  return provider(PRIMARY_GOOGLE_MODEL_ID);
}
