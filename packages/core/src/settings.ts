import { type RuntimeSettings, runtimeSettingsSchema } from "./schemas";

function csv(value: string | undefined, fallback: string[]) {
  if (!value) {
    return fallback;
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getRuntimeSettings(env: NodeJS.ProcessEnv = process.env): RuntimeSettings {
  return runtimeSettingsSchema.parse({
    demoMode: env.NEXT_PUBLIC_DEMO_MODE !== "false" || !env.OPENAI_API_KEY,
    provider: env.OPENAI_API_KEY ? env.AI_PROVIDER ?? "openai" : "mock",
    workerModel: env.OPENAI_WORKER_MODEL ?? "computer-use-preview",
    auditorModel: env.OPENAI_AUDITOR_MODEL ?? "gpt-4.1",
    workerMode: env.GROUNDHOG_WORKER_MODE ?? "demo",
    dryRun: env.GROUNDHOG_DRY_RUN !== "false",
    domainSafelist: csv(env.DOMAIN_SAFELIST, ["localhost", "127.0.0.1", "example.com"]),
    humanApprovalRequired: env.HUMAN_APPROVAL_REQUIRED !== "false",
    dangerAllowWrites: env.DANGER_ALLOW_WRITES === "true"
  });
}
