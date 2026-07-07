import {
  type AuditorDiagnosis,
  type DemoScenario,
  type RulePatch,
  type WorkflowRun
} from "@groundhog/core";
import { AUDITOR_PROMPT_VERSION, auditorSystemPrompt } from "./prompts/auditor.v1";
import type { StructuredAIProvider } from "./provider";
import { rulePatchSchema } from "@groundhog/core";

function baseRule(scenario: DemoScenario, run: WorkflowRun): Omit<RulePatch, "title" | "trigger" | "remedy" | "validator" | "confidence"> {
  return {
    id: `candidate-${scenario.id}-${run.id}`,
    scope: {
      domain: scenario.domain,
      pathPattern: scenario.path,
      taskType: scenario.taskType,
      pageFingerprint: `${scenario.path.replace("/", "") || "home"}-demo-fingerprint`
    },
    provenance: {
      runId: run.id,
      stepId: "step-perform-task",
      auditorVersion: AUDITOR_PROMPT_VERSION,
      traceDigest: `trc-${scenario.id.replaceAll("-", "").slice(0, 8)}`,
      createdAt: "2026-07-08T00:20:09.000+05:00"
    },
    status: "candidate",
    expiresAt: "2026-10-08T00:00:00.000+05:00",
    promotionCandidate: false,
    riskLevel: "low"
  };
}

export function draftRuleForScenario(scenario: DemoScenario, run: WorkflowRun): RulePatch {
  const common = baseRule(scenario, run);

  if (scenario.id === "price-header-alias") {
    return {
      ...common,
      title: "Normalize Current Price header to Price",
      trigger: {
        failureClass: "table_alias_mismatch",
        when: "A required Price column is absent but Current Price is present in the same product table.",
        evidence: ["Validator reported missing Price header", "DOM snapshot includes Current Price"]
      },
      remedy: {
        type: "alias_map",
        description: "Normalize Current Price to Price for this catalog task before extraction.",
        selectorStrategy: ["table[aria-label='Products']", "thead th", "header text similarity"],
        aliasMap: { "Current Price": "Price" },
        maxAttempts: 2,
        requiresHumanApproval: false
      },
      validator: {
        type: "trace_slice_replay",
        description: "Replay extraction and require each row to contain a currency-formatted Price value.",
        assertions: ["No missing Price values", "At least one currency value is present"]
      },
      confidence: 0.92
    };
  }

  if (scenario.id === "selector-label-drift") {
    return {
      ...common,
      title: "Use semantic export locator after selector drift",
      trigger: {
        failureClass: "selector_drift",
        when: "The brittle export selector is absent but a visible export/download action remains.",
        evidence: ["Selector lookup failed", "Visible role button matches report export intent"]
      },
      remedy: {
        type: "semantic_locator",
        description: "Use role and text intent first, with Stagehand semantic action as an optional fallback.",
        selectorStrategy: [
          "getByRole('button', { name: /export|download/i })",
          "button:has-text('Export report')",
          "stagehand.act('start the report export')"
        ],
        maxAttempts: 3,
        requiresHumanApproval: false
      },
      validator: {
        type: "post_condition",
        description: "Require export queued toast and job id evidence.",
        assertions: ["Export queued toast visible", "Job id starts with exp_"]
      },
      confidence: 0.86,
      riskLevel: "medium"
    };
  }

  return {
    ...common,
    title: "Stop modal dead-click loops and recover",
    trigger: {
      failureClass: "looping_behavior",
      when: "The same click target repeats without DOM progress while a modal blocks the page.",
      evidence: ["Repeated click coordinates", "DOM hash unchanged", "Modal still visible"]
    },
    remedy: {
      type: "modal_recovery",
      description: "Stop after repeated no-op clicks, search close affordances, and backtrack to the checkpoint.",
      selectorStrategy: [
        "getByRole('button', { name: /close|dismiss|not now/i })",
        "[aria-label*='close' i]",
        "keyboard Escape only when no conflicting shortcut is present"
      ],
      maxAttempts: 2,
      requiresHumanApproval: false
    },
    validator: {
      type: "loop_guard",
      description: "Require modal disappearance and DOM progress before resuming.",
      assertions: ["Modal is absent", "DOM hash changes", "Continue button is enabled"]
    },
    confidence: 0.78,
    riskLevel: "medium"
  };
}

export async function auditFailedRun(
  provider: StructuredAIProvider,
  scenario: DemoScenario,
  run: WorkflowRun,
  model = "mock-auditor-json-v1"
): Promise<AuditorDiagnosis> {
  const proposedRule = await provider.generateStructured({
    model,
    system: auditorSystemPrompt,
    prompt: JSON.stringify(draftRuleForScenario(scenario, run)),
    schema: rulePatchSchema
  });

  return {
    id: `diagnosis-${scenario.id}-${run.id}`,
    runId: run.id,
    failureClass: scenario.failureClass,
    rootCause: scenario.description,
    evidence: run.validators.flatMap((validator) => validator.evidence),
    proposedRule,
    confidence: proposedRule.confidence
  };
}
