import {
  type ReplayOutcome,
  type RiskLevel,
  type RulePatch,
  rulePatchSchema
} from "./schemas";

export type RuleGuardResult = {
  accepted: boolean;
  normalized?: RulePatch;
  reasons: string[];
  riskLevel: RiskLevel;
  duplicateOf?: string;
  conflictsWith?: string[];
};

const broadPathPatterns = new Set(["*", "/*", "/.*", ".*"]);

export function evaluateRuleRisk(rule: RulePatch): RiskLevel {
  if (rule.remedy.requiresHumanApproval || rule.remedy.type === "human_approval") {
    return "high";
  }

  if (broadPathPatterns.has(rule.scope.pathPattern) || rule.confidence < 0.6) {
    return "medium";
  }

  if (rule.remedy.type === "modal_recovery" || rule.remedy.type === "backtrack_and_retry") {
    return "medium";
  }

  return "low";
}

export function scopeMatches(rule: RulePatch, context: { domain: string; path: string; taskType: string }) {
  if (rule.status !== "active" && rule.status !== "promoted") {
    return false;
  }

  if (rule.expiresAt && Date.parse(rule.expiresAt) < Date.now()) {
    return false;
  }

  const domainMatches = rule.scope.domain === context.domain;
  const taskMatches = rule.scope.taskType === context.taskType;
  const pathRegex = new RegExp(`^${rule.scope.pathPattern.replaceAll("*", ".*")}$`);
  return domainMatches && taskMatches && pathRegex.test(context.path);
}

export function findDuplicateRule(rule: RulePatch, existingRules: RulePatch[]) {
  return existingRules.find((candidate) => {
    const sameScope =
      candidate.scope.domain === rule.scope.domain &&
      candidate.scope.pathPattern === rule.scope.pathPattern &&
      candidate.scope.taskType === rule.scope.taskType;
    const sameTrigger = candidate.trigger.failureClass === rule.trigger.failureClass;
    const sameRemedy =
      candidate.remedy.type === rule.remedy.type &&
      JSON.stringify(candidate.remedy.aliasMap ?? {}) === JSON.stringify(rule.remedy.aliasMap ?? {});

    return candidate.id !== rule.id && sameScope && sameTrigger && sameRemedy;
  });
}

export function findConflictingRules(rule: RulePatch, existingRules: RulePatch[]) {
  return existingRules.filter((candidate) => {
    if (candidate.id === rule.id || candidate.status === "quarantined" || candidate.status === "expired") {
      return false;
    }

    const overlaps =
      candidate.scope.domain === rule.scope.domain &&
      candidate.scope.taskType === rule.scope.taskType &&
      (candidate.scope.pathPattern === rule.scope.pathPattern ||
        candidate.scope.pathPattern === "*" ||
        rule.scope.pathPattern === "*");

    const sameTrigger = candidate.trigger.failureClass === rule.trigger.failureClass;
    const differentRemedy =
      candidate.remedy.type !== rule.remedy.type ||
      JSON.stringify(candidate.remedy.aliasMap ?? {}) !== JSON.stringify(rule.remedy.aliasMap ?? {});

    return overlaps && sameTrigger && differentRemedy;
  });
}

export function guardRulePatch(
  input: unknown,
  existingRules: RulePatch[] = [],
  options: { allowHighRisk?: boolean } = {}
): RuleGuardResult {
  const parsed = rulePatchSchema.safeParse(input);
  if (!parsed.success) {
    return {
      accepted: false,
      reasons: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      riskLevel: "high"
    };
  }

  const normalized = parsed.data;
  const riskLevel = evaluateRuleRisk(normalized);
  const reasons: string[] = [];
  const duplicate = findDuplicateRule(normalized, existingRules);
  const conflicts = findConflictingRules(normalized, existingRules);

  if (!normalized.provenance.traceDigest || normalized.provenance.traceDigest.length < 8) {
    reasons.push("Rule provenance must include a stable trace digest.");
  }

  if (normalized.confidence < 0.5) {
    reasons.push("Rule confidence is below the activation floor.");
  }

  if (riskLevel === "high" && !options.allowHighRisk) {
    reasons.push("High-risk rules require a human approval stub before activation.");
  }

  if (duplicate) {
    reasons.push(`Duplicate rule candidate matches ${duplicate.id}.`);
  }

  if (conflicts.length > 0) {
    reasons.push(`Conflicts with active rule(s): ${conflicts.map((rule) => rule.id).join(", ")}.`);
  }

  return {
    accepted: reasons.length === 0,
    normalized: {
      ...normalized,
      riskLevel
    },
    reasons,
    riskLevel,
    duplicateOf: duplicate?.id,
    conflictsWith: conflicts.map((rule) => rule.id)
  };
}

export function activateRuleAfterReplay(
  rule: RulePatch,
  replayOutcome: ReplayOutcome,
  relatedSuccessfulReplays: ReplayOutcome[] = []
): RulePatch {
  if (!replayOutcome.passed) {
    return {
      ...rule,
      status: "quarantined",
      promotionCandidate: false,
      quarantineReason: replayOutcome.reason,
      provenance: {
        ...rule.provenance,
        replayId: replayOutcome.id
      }
    };
  }

  const successfulUses = relatedSuccessfulReplays.filter(
    (outcome) => outcome.ruleId === rule.id && outcome.passed
  ).length + 1;
  const promotionCandidate = successfulUses >= 2;
  const promoted = successfulUses >= 3;

  return {
    ...rule,
    status: promoted ? "promoted" : "active",
    promotionCandidate,
    metaToolId: promoted ? `meta-${rule.id}` : rule.metaToolId,
    provenance: {
      ...rule.provenance,
      replayId: replayOutcome.id
    }
  };
}

export function decayRuleOnRegression(rule: RulePatch, reason: string): RulePatch {
  return {
    ...rule,
    status: "quarantined",
    promotionCandidate: false,
    quarantineReason: `Regression evidence recorded: ${reason}`
  };
}
