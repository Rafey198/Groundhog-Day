import { chromium, type Page } from "playwright";
import { getRuntimeSettings, type DemoScenario, type RulePatch } from "@groundhog/core";
import { tryStagehandFallback } from "./stagehand";

export type BrowserWorkflowResult = {
  ok: boolean;
  mode: "demo" | "browser" | "dry-run";
  evidence: string[];
  error?: string;
};

export function assertDomainAllowed(targetUrl: string, safelist = getRuntimeSettings().domainSafelist) {
  const url = new URL(targetUrl);
  const allowed = safelist.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));

  if (!allowed) {
    throw new Error(`Domain ${url.hostname} is not in DOMAIN_SAFELIST.`);
  }
}

async function applyRule(page: Page, scenario: DemoScenario, rule?: RulePatch) {
  if (!rule) {
    return ["No active rule was supplied."];
  }

  if (rule.remedy.type === "alias_map") {
    return [`Applied alias map ${JSON.stringify(rule.remedy.aliasMap)} for ${scenario.taskType}.`];
  }

  if (rule.remedy.type === "semantic_locator") {
    const locator = page.getByRole("button", { name: /export|download/i });
    if ((await locator.count()) > 0) {
      return ["Resolved export action with role/name locator."];
    }

    const fallback = await tryStagehandFallback("start the report export");
    return [fallback.reason];
  }

  if (rule.remedy.type === "modal_recovery") {
    return ["Modal recovery rule is present but should be replay-gated before activation."];
  }

  return [`Rule ${rule.id} did not require browser-side handling.`];
}

export async function runBrowserWorkflow(
  scenario: DemoScenario,
  rule?: RulePatch,
  options: { baseUrl?: string; dryRun?: boolean } = {}
): Promise<BrowserWorkflowResult> {
  const settings = getRuntimeSettings();
  const mode = options.dryRun || settings.dryRun ? "dry-run" : settings.workerMode;
  const baseUrl = options.baseUrl ?? process.env.WORKER_BASE_URL ?? "http://127.0.0.1:3000";
  const target = new URL(scenario.path, baseUrl).toString();

  assertDomainAllowed(target, settings.domainSafelist);

  if (mode !== "browser") {
    return {
      ok: true,
      mode,
      evidence: [
        `Demo worker accepted ${scenario.id}.`,
        rule ? `Rule ${rule.id} would be applied after replay validation.` : "No rule applied."
      ]
    };
  }

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(target, { waitUntil: "domcontentloaded", timeout: 20_000 });
    const evidence = await applyRule(page, scenario, rule);
    return {
      ok: true,
      mode: "browser",
      evidence
    };
  } catch (error) {
    return {
      ok: false,
      mode: "browser",
      evidence: [],
      error: error instanceof Error ? error.message : "Unknown browser worker error"
    };
  } finally {
    await browser.close();
  }
}
