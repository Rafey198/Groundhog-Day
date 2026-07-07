import { z } from "zod";

export const isoDateStringSchema = z.string().datetime({ offset: true });

export const failureClassSchema = z.enum([
  "selector_drift",
  "layout_change",
  "table_alias_mismatch",
  "auth_wall",
  "timeout",
  "grounding_error",
  "validation_mismatch",
  "looping_behavior",
  "premature_success_claim",
  "tool_error",
  "unknown"
]);

export const ruleStatusSchema = z.enum([
  "draft",
  "candidate",
  "active",
  "quarantined",
  "expired",
  "promoted"
]);

export const riskLevelSchema = z.enum(["low", "medium", "high"]);

export const ruleScopeSchema = z.object({
  domain: z.string().min(1),
  pathPattern: z.string().min(1),
  taskType: z.string().min(1),
  pageFingerprint: z.string().optional()
});

export const ruleTriggerSchema = z.object({
  failureClass: failureClassSchema,
  when: z.string().min(1),
  evidence: z.array(z.string()).default([])
});

export const ruleRemedySchema = z.object({
  type: z.enum([
    "alias_map",
    "semantic_locator",
    "modal_recovery",
    "backtrack_and_retry",
    "timeout_budget",
    "human_approval",
    "stop_condition"
  ]),
  description: z.string().min(1),
  selectorStrategy: z.array(z.string()).default([]),
  aliasMap: z.record(z.string(), z.string()).optional(),
  maxAttempts: z.number().int().min(1).max(5).default(2),
  requiresHumanApproval: z.boolean().default(false)
});

export const ruleValidatorSchema = z.object({
  type: z.enum([
    "post_condition",
    "trace_slice_replay",
    "schema_assertion",
    "visual_assertion",
    "loop_guard"
  ]),
  description: z.string().min(1),
  assertions: z.array(z.string().min(1)).min(1)
});

export const ruleProvenanceSchema = z.object({
  runId: z.string().min(1),
  stepId: z.string().min(1),
  auditorVersion: z.string().min(1),
  traceDigest: z.string().min(8),
  createdAt: isoDateStringSchema,
  replayId: z.string().optional()
});

export const rulePatchSchema = z
  .object({
    id: z.string().min(3),
    title: z.string().min(3),
    scope: ruleScopeSchema,
    trigger: ruleTriggerSchema,
    remedy: ruleRemedySchema,
    validator: ruleValidatorSchema,
    confidence: z.number().min(0).max(1),
    provenance: ruleProvenanceSchema,
    status: ruleStatusSchema.default("candidate"),
    expiresAt: isoDateStringSchema.optional(),
    promotionCandidate: z.boolean().default(false),
    quarantineReason: z.string().optional(),
    riskLevel: riskLevelSchema.default("low"),
    metaToolId: z.string().optional()
  })
  .superRefine((rule, ctx) => {
    if (rule.status === "quarantined" && !rule.quarantineReason) {
      ctx.addIssue({
        code: "custom",
        path: ["quarantineReason"],
        message: "Quarantined rules must explain why they cannot activate."
      });
    }
  });

export const validatorResultSchema = z.object({
  id: z.string(),
  stepId: z.string(),
  passed: z.boolean(),
  description: z.string(),
  evidence: z.array(z.string()).default([]),
  expected: z.string().optional(),
  actual: z.string().optional()
});

export const screenshotMetadataSchema = z.object({
  id: z.string(),
  stepId: z.string(),
  label: z.string(),
  path: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  capturedAt: isoDateStringSchema
});

export const domSnapshotSchema = z.object({
  id: z.string(),
  stepId: z.string(),
  url: z.string(),
  title: z.string(),
  hash: z.string(),
  capturedAt: isoDateStringSchema,
  excerpt: z.string()
});

export const runEventTypeSchema = z.enum([
  "worker_plan",
  "step_started",
  "step_succeeded",
  "step_failed",
  "validator_passed",
  "validator_failed",
  "local_recovery",
  "trace_frozen",
  "auditor_started",
  "auditor_diagnosis",
  "rule_candidate",
  "guard_rejected",
  "replay_started",
  "replay_passed",
  "replay_failed",
  "rule_activated",
  "checkpoint_retry",
  "run_succeeded",
  "run_failed"
]);

export const runEventSchema = z.object({
  id: z.string(),
  runId: z.string(),
  stepId: z.string().optional(),
  type: runEventTypeSchema,
  title: z.string(),
  summary: z.string(),
  ts: isoDateStringSchema,
  metadata: z.record(z.string(), z.unknown()).default({})
});

export const spanSchema = z.object({
  id: z.string(),
  runId: z.string(),
  parentId: z.string().optional(),
  name: z.string(),
  status: z.enum(["ok", "error", "pending"]),
  startedAt: isoDateStringSchema,
  endedAt: isoDateStringSchema.optional(),
  attributes: z.record(z.string(), z.unknown()).default({})
});

export const replayOutcomeSchema = z.object({
  id: z.string(),
  runId: z.string(),
  ruleId: z.string(),
  passed: z.boolean(),
  reason: z.string(),
  evidence: z.array(z.string()).default([]),
  startedAt: isoDateStringSchema,
  endedAt: isoDateStringSchema
});

export const auditorDiagnosisSchema = z.object({
  id: z.string(),
  runId: z.string(),
  failureClass: failureClassSchema,
  rootCause: z.string(),
  evidence: z.array(z.string()),
  proposedRule: rulePatchSchema,
  confidence: z.number().min(0).max(1)
});

export const workflowRunSchema = z.object({
  id: z.string(),
  taskType: z.string(),
  title: z.string(),
  domain: z.string(),
  path: z.string(),
  status: z.enum(["queued", "running", "succeeded", "failed", "repaired"]),
  mode: z.enum(["demo", "browser", "dry-run"]),
  startedAt: isoDateStringSchema,
  endedAt: isoDateStringSchema.optional(),
  workerModel: z.string(),
  auditorModel: z.string().optional(),
  costUsd: z.number().nonnegative().default(0),
  events: z.array(runEventSchema),
  spans: z.array(spanSchema),
  validators: z.array(validatorResultSchema),
  screenshots: z.array(screenshotMetadataSchema),
  domSnapshots: z.array(domSnapshotSchema),
  auditorDiagnosis: auditorDiagnosisSchema.optional(),
  replayOutcome: replayOutcomeSchema.optional(),
  activeRuleIds: z.array(z.string()).default([]),
  recoveredByRuleId: z.string().optional()
});

export const failurePatternSchema = z.object({
  id: z.string(),
  failureClass: failureClassSchema,
  domain: z.string(),
  pathPattern: z.string(),
  taskType: z.string(),
  signature: z.string(),
  summary: z.string(),
  lastSeenAt: isoDateStringSchema,
  recurrenceCount: z.number().int().nonnegative(),
  embedding: z.array(z.number()).optional()
});

export const workflowMetaToolSchema = z.object({
  id: z.string(),
  title: z.string(),
  sourceRuleId: z.string(),
  scope: ruleScopeSchema,
  createdAt: isoDateStringSchema,
  successCount: z.number().int().nonnegative(),
  description: z.string()
});

export const benchmarkVariantSchema = z.enum([
  "baseline",
  "local_recovery",
  "auditor_no_replay",
  "auditor_replay"
]);

export const benchmarkResultSchema = z.object({
  variant: benchmarkVariantSchema,
  taskSuccessRate: z.number(),
  repairSuccessRate: z.number(),
  failureRecurrenceRate: z.number(),
  catastrophicFalseSuccessRate: z.number(),
  averageSteps: z.number(),
  averageRetries: z.number(),
  latencyMs: z.number(),
  tokenCostUsd: z.number(),
  rulePrecision: z.number(),
  replayPassRate: z.number(),
  rulePromotionRate: z.number()
});

export const demoScenarioSchema = z.object({
  id: z.enum([
    "price-header-alias",
    "selector-label-drift",
    "modal-loop-guard"
  ]),
  title: z.string(),
  failureClass: failureClassSchema,
  taskType: z.string(),
  domain: z.string(),
  path: z.string(),
  description: z.string(),
  expectedRepair: z.string()
});

export const runtimeSettingsSchema = z.object({
  demoMode: z.boolean(),
  provider: z.enum(["openai", "mock"]),
  workerModel: z.string(),
  auditorModel: z.string(),
  workerMode: z.enum(["demo", "browser", "dry-run"]),
  dryRun: z.boolean(),
  domainSafelist: z.array(z.string()),
  humanApprovalRequired: z.boolean(),
  dangerAllowWrites: z.boolean().default(false)
});

export type FailureClass = z.infer<typeof failureClassSchema>;
export type RuleStatus = z.infer<typeof ruleStatusSchema>;
export type RiskLevel = z.infer<typeof riskLevelSchema>;
export type RuleScope = z.infer<typeof ruleScopeSchema>;
export type RulePatch = z.infer<typeof rulePatchSchema>;
export type ValidatorResult = z.infer<typeof validatorResultSchema>;
export type RunEvent = z.infer<typeof runEventSchema>;
export type Span = z.infer<typeof spanSchema>;
export type ReplayOutcome = z.infer<typeof replayOutcomeSchema>;
export type AuditorDiagnosis = z.infer<typeof auditorDiagnosisSchema>;
export type WorkflowRun = z.infer<typeof workflowRunSchema>;
export type FailurePattern = z.infer<typeof failurePatternSchema>;
export type WorkflowMetaTool = z.infer<typeof workflowMetaToolSchema>;
export type BenchmarkVariant = z.infer<typeof benchmarkVariantSchema>;
export type BenchmarkResult = z.infer<typeof benchmarkResultSchema>;
export type DemoScenario = z.infer<typeof demoScenarioSchema>;
export type RuntimeSettings = z.infer<typeof runtimeSettingsSchema>;
