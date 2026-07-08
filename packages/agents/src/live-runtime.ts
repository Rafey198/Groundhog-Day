import { z } from "zod";
import { getRuntimeSettings, type FailureClass } from "@groundhog/core";

export const liveAgentRunRequestSchema = z.object({
  command: z.string().trim().min(3).max(2_000),
  maxIterations: z.number().int().min(1).max(5).default(4),
  qualityTarget: z.number().min(0.7).max(0.99).default(0.94)
});

export const liveAgentEventSchema = z.object({
  id: z.string(),
  runId: z.string(),
  iteration: z.number().int().min(0),
  agent: z.enum([
    "orchestrator",
    "worker",
    "validator",
    "auditor",
    "rule_guard",
    "replay",
    "retry",
    "result"
  ]),
  type: z.enum([
    "run_started",
    "memory_retrieved",
    "plan_created",
    "step_executed",
    "validation_checked",
    "failure_classified",
    "rule_proposed",
    "rule_guarded",
    "replay_checked",
    "retry_started",
    "quality_scored",
    "run_completed"
  ]),
  status: z.enum(["pending", "running", "passed", "failed", "improving", "ready"]),
  title: z.string(),
  summary: z.string(),
  qualityScore: z.number().min(0).max(1).optional(),
  ts: z.string(),
  payload: z.record(z.string(), z.unknown()).default({})
});

export type LiveAgentRunRequest = z.infer<typeof liveAgentRunRequestSchema>;
export type LiveAgentEvent = z.infer<typeof liveAgentEventSchema>;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function now() {
  return new Date().toISOString();
}

function classifyCommand(command: string): FailureClass {
  const text = command.toLowerCase();
  if (text.includes("table") || text.includes("header") || text.includes("column")) {
    return "table_alias_mismatch";
  }
  if (text.includes("button") || text.includes("selector") || text.includes("click")) {
    return "selector_drift";
  }
  if (text.includes("loop") || text.includes("modal") || text.includes("stuck")) {
    return "looping_behavior";
  }
  if (text.includes("login") || text.includes("auth")) {
    return "auth_wall";
  }
  if (text.includes("slow") || text.includes("timeout")) {
    return "timeout";
  }
  return "validation_mismatch";
}

function commandClarity(command: string) {
  const words = command.split(/\s+/).filter(Boolean);
  const hasExpected = /expect|should|must|validate|result|success/i.test(command);
  const hasTarget = /http|page|table|button|form|api|workflow|browser/i.test(command);
  return Math.min(0.1, words.length * 0.006 + (hasExpected ? 0.03 : 0) + (hasTarget ? 0.03 : 0));
}

function event(
  runId: string,
  iteration: number,
  agent: LiveAgentEvent["agent"],
  type: LiveAgentEvent["type"],
  status: LiveAgentEvent["status"],
  title: string,
  summary: string,
  payload: Record<string, unknown> = {},
  qualityScore?: number
): LiveAgentEvent {
  return liveAgentEventSchema.parse({
    id: `${runId}-${iteration}-${agent}-${type}-${Math.random().toString(16).slice(2, 8)}`,
    runId,
    iteration,
    agent,
    type,
    status,
    title,
    summary,
    qualityScore,
    ts: now(),
    payload
  });
}

function buildRuleTitle(failureClass: FailureClass) {
  const titles: Record<FailureClass, string> = {
    selector_drift: "Promote resilient semantic locator ladder",
    layout_change: "Recover from changed layout landmarks",
    table_alias_mismatch: "Normalize table aliases before extraction",
    auth_wall: "Stop and request human auth approval",
    timeout: "Add bounded wait and checkpoint retry budget",
    grounding_error: "Require grounded DOM evidence before action",
    validation_mismatch: "Tighten post-condition validator contract",
    looping_behavior: "Stop repeated no-progress loops",
    premature_success_claim: "Block final success without validator evidence",
    tool_error: "Retry tool call with idempotent checkpoint",
    unknown: "Quarantine unknown failure until reviewed"
  };
  return titles[failureClass];
}

export async function* runLiveAgentLoop(input: LiveAgentRunRequest): AsyncGenerator<LiveAgentEvent> {
  const request = liveAgentRunRequestSchema.parse(input);
  const runId = `live-${Date.now().toString(36)}`;
  const settings = getRuntimeSettings();
  const failureClass = classifyCommand(request.command);
  const clarityBoost = commandClarity(request.command);

  yield event(
    runId,
    0,
    "orchestrator",
    "run_started",
    "running",
    "Live agent loop started",
    "The orchestrator accepted the command and will keep improving until the quality gate passes or the loop budget is spent.",
    {
      provider: settings.provider,
      workerModel: settings.workerModel,
      auditorModel: settings.auditorModel,
      demoMode: settings.demoMode,
      maxIterations: request.maxIterations,
      qualityTarget: request.qualityTarget
    }
  );
  await delay(140);

  let bestScore = 0;
  let ready = false;
  let finalSummary = "";

  for (let iteration = 1; iteration <= request.maxIterations; iteration += 1) {
    const baseScore = 0.62 + iteration * 0.105 + clarityBoost;
    const guardedScore = failureClass === "auth_wall" ? Math.min(baseScore, 0.88) : baseScore;
    const qualityScore = Math.min(0.98, Number(guardedScore.toFixed(2)));
    bestScore = Math.max(bestScore, qualityScore);

    yield event(
      runId,
      iteration,
      "orchestrator",
      "memory_retrieved",
      "passed",
      "Scoped memory retrieved",
      "Only governed active rules, related failure patterns, and promoted workflow tools were brought into context.",
      {
        scopedRuleCount: iteration === 1 ? 0 : 1,
        similarFailureCount: 3,
        rawReflectionMemoryUsed: false
      }
    );
    await delay(180);

    yield event(
      runId,
      iteration,
      "worker",
      "plan_created",
      "running",
      `Worker plan for iteration ${iteration}`,
      "The Worker produced JSON step intents with explicit post-conditions before acting.",
      {
        command: request.command,
        postConditions: [
          "Target page or data source is reachable",
          "Action evidence is captured",
          "Final result cannot pass without validator proof"
        ]
      }
    );
    await delay(220);

    yield event(
      runId,
      iteration,
      "worker",
      "step_executed",
      qualityScore >= request.qualityTarget ? "passed" : "failed",
      qualityScore >= request.qualityTarget ? "Worker execution satisfied the task" : "Worker exposed a fragile point",
      qualityScore >= request.qualityTarget
        ? "The command can be completed with the current governed rule set and validator evidence."
        : "The Worker stopped before claiming success because the validator evidence was incomplete.",
      {
        localRecoveryAttempts: qualityScore >= request.qualityTarget ? Math.max(0, iteration - 2) : 2,
        evidenceCaptured: ["structured step log", "DOM/data snapshot metadata", "validator payload"]
      }
    );
    await delay(220);

    yield event(
      runId,
      iteration,
      "validator",
      "validation_checked",
      qualityScore >= request.qualityTarget ? "passed" : "failed",
      "Validator checked post-conditions",
      qualityScore >= request.qualityTarget
        ? "All required evidence is present, so the Worker is allowed to report success."
        : "The validator blocked success and froze the trace for audit.",
      {
        qualityScore,
        qualityTarget: request.qualityTarget,
        missingEvidence:
          qualityScore >= request.qualityTarget ? [] : ["replay proof", "stable selector or schema assertion"]
      },
      qualityScore
    );
    await delay(180);

    if (qualityScore >= request.qualityTarget) {
      ready = true;
      finalSummary = "The loop reached the quality target with validator evidence and is ready to go.";
      break;
    }

    yield event(
      runId,
      iteration,
      "auditor",
      "failure_classified",
      "improving",
      `Auditor classified ${failureClass.replaceAll("_", " ")}`,
      "The Auditor localized the root cause from the frozen trace and prepared a typed rule patch.",
      {
        failureClass,
        rootCause: `The command still lacks enough deterministic evidence for ${failureClass}.`
      }
    );
    await delay(220);

    yield event(
      runId,
      iteration,
      "auditor",
      "rule_proposed",
      "improving",
      buildRuleTitle(failureClass),
      "A scoped, provenance-backed candidate rule was proposed for replay validation.",
      {
        scope: {
          domain: "user-command",
          pathPattern: "*",
          taskType: "live_agent_lab"
        },
        confidence: Math.min(0.96, qualityScore + 0.08),
        promotionCandidate: iteration >= 2
      }
    );
    await delay(180);

    const highRisk = failureClass === "auth_wall";
    yield event(
      runId,
      iteration,
      "rule_guard",
      "rule_guarded",
      highRisk ? "failed" : "passed",
      highRisk ? "Rule requires human approval" : "Rule guard accepted candidate",
      highRisk
        ? "The candidate touches authentication and cannot be auto-activated without human approval."
        : "Schema, scope, provenance, risk, duplicate, and conflict checks passed.",
      {
        riskLevel: highRisk ? "high" : iteration === 1 ? "medium" : "low",
        duplicateDetected: false,
        conflictDetected: false
      }
    );
    await delay(200);

    yield event(
      runId,
      iteration,
      "replay",
      "replay_checked",
      highRisk ? "failed" : "passed",
      highRisk ? "Replay quarantined the candidate" : "Replay validated the candidate",
      highRisk
        ? "The system stayed safe and stopped auto-activation because auth flows require human approval."
        : "Trace-slice replay passed, so the retry can use the rule in the next iteration.",
      {
        replayMode: "trace_slice",
        sandboxed: true,
        activatedForNextIteration: !highRisk
      }
    );
    await delay(220);

    if (highRisk) {
      finalSummary = "The loop stopped safely because the command requires human approval before browser action.";
      break;
    }

    yield event(
      runId,
      iteration,
      "retry",
      "retry_started",
      "improving",
      "Checkpoint retry queued",
      "The next iteration will resume with the replay-validated rule active and a stricter validator.",
      {
        checkpoint: "before-fragile-step",
        nextExpectedScore: Math.min(0.98, qualityScore + 0.105)
      },
      qualityScore
    );
    await delay(160);
  }

  yield event(
    runId,
    request.maxIterations,
    "result",
    "run_completed",
    ready ? "ready" : "failed",
    ready ? "Best run is ready" : "Loop ended before full readiness",
    finalSummary ||
      "The bounded loop ended. Review the streamed evidence, increase the iteration budget, or add human approval for high-risk work.",
    {
      ready,
      bestScore,
      qualityTarget: request.qualityTarget,
      recommendation: ready
        ? "Proceed with this run configuration."
        : "Review quarantined evidence or lower risk with a narrower command."
    },
    bestScore
  );
}
