import {
  type DemoScenario,
  type ReplayOutcome,
  type RulePatch,
  activateRuleAfterReplay
} from "@groundhog/core";

export function replayRulePatch(rule: RulePatch, scenario: DemoScenario, runId: string): ReplayOutcome {
  const passed = scenario.id !== "modal-loop-guard";

  return {
    id: `replay-${scenario.id}-${rule.id}`,
    runId,
    ruleId: rule.id,
    passed,
    reason: passed
      ? `Replay passed for ${scenario.title}; validator evidence matched the proposed remedy.`
      : "Replay failed because the modal Escape fallback conflicts with a checkout shortcut variant.",
    evidence: passed
      ? [scenario.expectedRepair, "Trace-slice replay attached validator evidence"]
      : ["Modal remained visible on variant B", "Candidate rule kept quarantined"],
    startedAt: "2026-07-08T00:20:10.000+05:00",
    endedAt: "2026-07-08T00:20:12.500+05:00"
  };
}

export function validateReplayAndPromote(rule: RulePatch, scenario: DemoScenario, runId: string) {
  const replay = replayRulePatch(rule, scenario, runId);
  return {
    replay,
    rule: activateRuleAfterReplay(rule, replay)
  };
}
