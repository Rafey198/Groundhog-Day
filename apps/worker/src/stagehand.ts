export type StagehandFallbackResult = {
  available: boolean;
  action: string;
  reason: string;
};

type DynamicImporter = (name: string) => Promise<unknown>;

const dynamicImport = new Function("name", "return import(name)") as DynamicImporter;

export async function tryStagehandFallback(action: string): Promise<StagehandFallbackResult> {
  if (process.env.STAGEHAND_ENABLED !== "true") {
    return {
      available: false,
      action,
      reason: "STAGEHAND_ENABLED is not true."
    };
  }

  try {
    await dynamicImport("@browserbasehq/stagehand");
    return {
      available: true,
      action,
      reason: "Stagehand package is available. Wire credentials to execute semantic fallback actions."
    };
  } catch {
    return {
      available: false,
      action,
      reason: "Stagehand package is not installed. Playwright deterministic locators remain active."
    };
  }
}
