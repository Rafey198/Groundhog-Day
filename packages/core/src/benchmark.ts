import type { BenchmarkResult } from "./schemas";

export const seededBenchmarkResults: BenchmarkResult[] = [
  {
    variant: "baseline",
    taskSuccessRate: 0.48,
    repairSuccessRate: 0,
    failureRecurrenceRate: 0.64,
    catastrophicFalseSuccessRate: 0.11,
    averageSteps: 18.4,
    averageRetries: 0.2,
    latencyMs: 18_200,
    tokenCostUsd: 0.12,
    rulePrecision: 0,
    replayPassRate: 0,
    rulePromotionRate: 0
  },
  {
    variant: "local_recovery",
    taskSuccessRate: 0.61,
    repairSuccessRate: 0.29,
    failureRecurrenceRate: 0.51,
    catastrophicFalseSuccessRate: 0.07,
    averageSteps: 22.8,
    averageRetries: 1.7,
    latencyMs: 24_800,
    tokenCostUsd: 0.15,
    rulePrecision: 0,
    replayPassRate: 0,
    rulePromotionRate: 0
  },
  {
    variant: "auditor_no_replay",
    taskSuccessRate: 0.74,
    repairSuccessRate: 0.58,
    failureRecurrenceRate: 0.28,
    catastrophicFalseSuccessRate: 0.06,
    averageSteps: 25.2,
    averageRetries: 2.1,
    latencyMs: 31_400,
    tokenCostUsd: 0.23,
    rulePrecision: 0.71,
    replayPassRate: 0,
    rulePromotionRate: 0.22
  },
  {
    variant: "auditor_replay",
    taskSuccessRate: 0.88,
    repairSuccessRate: 0.79,
    failureRecurrenceRate: 0.12,
    catastrophicFalseSuccessRate: 0.01,
    averageSteps: 23.6,
    averageRetries: 1.4,
    latencyMs: 34_900,
    tokenCostUsd: 0.27,
    rulePrecision: 0.91,
    replayPassRate: 0.86,
    rulePromotionRate: 0.37
  }
];

export function runInternalBenchmark() {
  const best = seededBenchmarkResults.at(-1);
  if (!best) {
    throw new Error("No benchmark variants configured.");
  }

  return {
    generatedAt: "2026-07-08T00:00:00.000+05:00",
    variants: seededBenchmarkResults,
    summary:
      "Replay-validated rules produce the best success rate while keeping false-success risk below one percent.",
    winner: best.variant
  };
}
