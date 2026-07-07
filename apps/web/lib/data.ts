import {
  demoScenarios,
  runInternalBenchmark,
  seededBenchmarkResults,
  seededFailurePatterns,
  seededMetaTools,
  seededReplayOutcomes,
  seededRules,
  seededRuns
} from "@groundhog/core";

export function getDashboardStats() {
  const repaired = seededRuns.filter((run) => run.status === "repaired").length;
  const failed = seededRuns.filter((run) => run.status === "failed").length;
  const activeRules = seededRules.filter((rule) => rule.status === "active" || rule.status === "promoted").length;
  const replayPasses = seededReplayOutcomes.filter((outcome) => outcome.passed).length;

  return {
    totalRuns: seededRuns.length,
    repaired,
    failed,
    activeRules,
    repairRate: repaired / seededRuns.length,
    averageTimeToRecoverySeconds: 17.6,
    replayPassRate: replayPasses / seededReplayOutcomes.length,
    failureRecurrenceRate: 0.12
  };
}

export function getRecentRuns() {
  return [...seededRuns].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
}

export function getRules() {
  return seededRules;
}

export function getBenchmarkData() {
  return {
    results: seededBenchmarkResults,
    report: runInternalBenchmark()
  };
}

export function getMemoryStores() {
  return {
    episodicRunLogs: seededRuns,
    normalizedFailurePatterns: seededFailurePatterns,
    governedActiveRulebook: seededRules,
    reusableWorkflowMetaTools: seededMetaTools,
    demoScenarios
  };
}
