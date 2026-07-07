import {
  type DemoScenario,
  type WorkflowRun,
  demoScenarios,
  guardRulePatch,
  seededFailurePatterns,
  seededMetaTools
} from "@groundhog/core";
import { auditFailedRun } from "./auditor";
import { createProviderFromEnv, type StructuredAIProvider } from "./provider";
import { buildFailedWorkerRun, createWorkerPlan } from "./worker";
import { validateReplayAndPromote } from "./replay";

export type SelfCorrectionDemoResult = {
  scenario: DemoScenario;
  failedRun: WorkflowRun;
  repairedRun: WorkflowRun;
  guard: ReturnType<typeof guardRulePatch>;
};

export async function runSelfCorrectionDemo(
  scenarioId: DemoScenario["id"] = "price-header-alias",
  provider: StructuredAIProvider = createProviderFromEnv()
): Promise<SelfCorrectionDemoResult> {
  const scenario =
    demoScenarios.find((candidate) => candidate.id === scenarioId) ?? demoScenarios[0]!;
  const plan = await createWorkerPlan(provider, {
    scenario,
    rules: [],
    failures: seededFailurePatterns,
    metaTools: seededMetaTools
  });
  const failedRun = buildFailedWorkerRun(scenario, plan, `demo-${scenario.id}-001`);
  const diagnosis = await auditFailedRun(provider, scenario, failedRun);
  const guard = guardRulePatch(diagnosis.proposedRule, []);
  const { replay, rule } = validateReplayAndPromote(diagnosis.proposedRule, scenario, failedRun.id);

  const repairedRun: WorkflowRun = {
    ...failedRun,
    id: `${failedRun.id}-retry`,
    status: replay.passed ? "repaired" : "failed",
    endedAt: "2026-07-08T00:20:18.000+05:00",
    auditorDiagnosis: diagnosis,
    replayOutcome: replay,
    activeRuleIds: rule.status === "active" || rule.status === "promoted" ? [rule.id] : [],
    recoveredByRuleId: replay.passed ? rule.id : undefined,
    validators: [
      ...failedRun.validators,
      {
        id: `${failedRun.id}-retry-validator`,
        stepId: "step-perform-task-retry",
        passed: replay.passed,
        description: replay.passed
          ? "Retry validator accepted the repaired workflow output."
          : "Retry validator stayed blocked because replay did not activate the rule.",
        evidence: replay.evidence,
        expected: scenario.expectedRepair,
        actual: replay.passed ? "Validated repair evidence attached." : replay.reason
      }
    ],
    events: [
      ...failedRun.events,
      {
        id: `${failedRun.id}-audit`,
        runId: `${failedRun.id}-retry`,
        type: "auditor_diagnosis",
        title: "Auditor proposed typed rule patch",
        summary: diagnosis.rootCause,
        ts: "2026-07-08T00:20:09.000+05:00",
        metadata: { failureClass: diagnosis.failureClass, confidence: diagnosis.confidence }
      },
      {
        id: `${failedRun.id}-candidate`,
        runId: `${failedRun.id}-retry`,
        type: "rule_candidate",
        title: "Rule guard evaluated candidate",
        summary: guard.accepted ? "Schema, scope, provenance, and risk checks passed." : guard.reasons.join(" "),
        ts: "2026-07-08T00:20:09.500+05:00",
        metadata: { riskLevel: guard.riskLevel, accepted: guard.accepted }
      },
      {
        id: `${failedRun.id}-replay`,
        runId: `${failedRun.id}-retry`,
        type: replay.passed ? "replay_passed" : "replay_failed",
        title: replay.passed ? "Replay validation passed" : "Replay validation failed",
        summary: replay.reason,
        ts: replay.endedAt,
        metadata: { replayId: replay.id }
      },
      {
        id: `${failedRun.id}-final`,
        runId: `${failedRun.id}-retry`,
        type: replay.passed ? "run_succeeded" : "run_failed",
        title: replay.passed ? "Checkpoint retry succeeded" : "Rule quarantined",
        summary: replay.passed
          ? "The original run resumed from checkpoint with the replay-validated rule active."
          : "The candidate stayed quarantined and the original run remained failed.",
        ts: "2026-07-08T00:20:18.000+05:00",
        metadata: { ruleId: rule.id, ruleStatus: rule.status }
      }
    ]
  };

  return {
    scenario,
    failedRun,
    repairedRun,
    guard
  };
}
