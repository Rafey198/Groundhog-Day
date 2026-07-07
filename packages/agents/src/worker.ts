import { z } from "zod";
import {
  type DemoScenario,
  type FailurePattern,
  type RulePatch,
  type WorkflowMetaTool,
  type WorkflowRun,
  retrieveMetaTools,
  retrieveScopedRules,
  retrieveSimilarFailures
} from "@groundhog/core";
import { WORKER_PROMPT_VERSION, workerSystemPrompt } from "./prompts/worker.v1";
import type { StructuredAIProvider } from "./provider";

export const workerPlanSchema = z.object({
  version: z.literal(WORKER_PROMPT_VERSION),
  taskType: z.string(),
  scopedRuleIds: z.array(z.string()),
  similarFailureIds: z.array(z.string()),
  metaToolIds: z.array(z.string()),
  steps: z.array(
    z.object({
      id: z.string(),
      intent: z.string(),
      postCondition: z.string(),
      localRecoveryBudget: z.number().int().min(0).max(3)
    })
  )
});

export type WorkerPlan = z.infer<typeof workerPlanSchema>;

export type WorkerMemoryInput = {
  scenario: DemoScenario;
  rules: RulePatch[];
  failures: FailurePattern[];
  metaTools: WorkflowMetaTool[];
};

export function buildWorkerMemory(input: WorkerMemoryInput) {
  const context = {
    domain: input.scenario.domain,
    path: input.scenario.path,
    taskType: input.scenario.taskType,
    query: input.scenario.description
  };

  return {
    scopedRules: retrieveScopedRules(context, input.rules),
    similarFailures: retrieveSimilarFailures(context, input.failures, 3),
    metaTools: retrieveMetaTools(context, input.metaTools)
  };
}

export async function createWorkerPlan(
  provider: StructuredAIProvider,
  input: WorkerMemoryInput,
  model = "mock-worker-json-v1"
): Promise<WorkerPlan> {
  const memory = buildWorkerMemory(input);
  const draft: WorkerPlan = {
    version: WORKER_PROMPT_VERSION,
    taskType: input.scenario.taskType,
    scopedRuleIds: memory.scopedRules.map((rule) => rule.id),
    similarFailureIds: memory.similarFailures.map((match) => match.failure.id),
    metaToolIds: memory.metaTools.map((tool) => tool.id),
    steps: [
      {
        id: "step-open",
        intent: `Open ${input.scenario.path} on ${input.scenario.domain}.`,
        postCondition: "Page title and main landmark are visible.",
        localRecoveryBudget: 1
      },
      {
        id: "step-perform-task",
        intent: input.scenario.expectedRepair,
        postCondition: "Task-specific validator evidence is attached.",
        localRecoveryBudget: 2
      }
    ]
  };

  return provider.generateStructured({
    model,
    system: workerSystemPrompt,
    prompt: JSON.stringify(draft),
    schema: workerPlanSchema
  });
}

export function workerWouldFailWithoutRule(scenario: DemoScenario, activeRules: RulePatch[]) {
  return !activeRules.some(
    (rule) =>
      rule.status === "active" &&
      rule.scope.domain === scenario.domain &&
      rule.scope.pathPattern === scenario.path &&
      rule.scope.taskType === scenario.taskType &&
      rule.trigger.failureClass === scenario.failureClass
  );
}

export function buildFailedWorkerRun(
  scenario: DemoScenario,
  plan: WorkerPlan,
  id = `demo-${scenario.id}`
): WorkflowRun {
  const startedAt = "2026-07-08T00:20:00.000+05:00";

  return {
    id,
    taskType: scenario.taskType,
    title: scenario.title,
    domain: scenario.domain,
    path: scenario.path,
    status: "failed",
    mode: "demo",
    startedAt,
    endedAt: "2026-07-08T00:20:07.500+05:00",
    workerModel: "mock-worker-json-v1",
    auditorModel: "mock-auditor-json-v1",
    costUsd: 0,
    activeRuleIds: plan.scopedRuleIds,
    events: [
      {
        id: `${id}-plan`,
        runId: id,
        type: "worker_plan",
        title: "Worker plan emitted",
        summary: `Planned ${plan.steps.length} steps with ${plan.scopedRuleIds.length} scoped rules.`,
        ts: "2026-07-08T00:20:00.200+05:00",
        metadata: { version: plan.version }
      },
      {
        id: `${id}-failure`,
        runId: id,
        stepId: "step-perform-task",
        type: "step_failed",
        title: "Validator blocked success",
        summary: scenario.description,
        ts: "2026-07-08T00:20:04.800+05:00",
        metadata: { failureClass: scenario.failureClass }
      },
      {
        id: `${id}-freeze`,
        runId: id,
        stepId: "step-perform-task",
        type: "trace_frozen",
        title: "Trace frozen for audit",
        summary: "Worker exhausted bounded local recovery and stopped before a false success.",
        ts: "2026-07-08T00:20:07.500+05:00",
        metadata: { traceDigest: `trc-${scenario.id.replaceAll("-", "").slice(0, 8)}` }
      }
    ],
    spans: [
      {
        id: `${id}-span-worker`,
        runId: id,
        name: "worker.execute",
        status: "error",
        startedAt,
        endedAt: "2026-07-08T00:20:07.500+05:00",
        attributes: {
          promptVersion: WORKER_PROMPT_VERSION,
          failureClass: scenario.failureClass
        }
      }
    ],
    validators: [
      {
        id: `${id}-validator`,
        stepId: "step-perform-task",
        passed: false,
        description: "Task validator requires concrete post-condition evidence.",
        evidence: [scenario.description],
        expected: scenario.expectedRepair,
        actual: "No validated evidence produced before audit."
      }
    ],
    screenshots: [
      {
        id: `${id}-screenshot`,
        stepId: "step-perform-task",
        label: "Failure point",
        path: `screenshots/demo/${id}.png`,
        width: 1440,
        height: 900,
        capturedAt: "2026-07-08T00:20:04.700+05:00"
      }
    ],
    domSnapshots: [
      {
        id: `${id}-dom`,
        stepId: "step-perform-task",
        url: `https://${scenario.domain}${scenario.path}`,
        title: scenario.title,
        hash: `dom-${scenario.id.replaceAll("-", "").slice(0, 8)}`,
        capturedAt: "2026-07-08T00:20:04.650+05:00",
        excerpt: scenario.description
      }
    ]
  };
}
