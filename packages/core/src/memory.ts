import type { FailurePattern, RulePatch, WorkflowMetaTool, WorkflowRun } from "./schemas";
import { scopeMatches } from "./rule-guard";

export type RetrievalContext = {
  domain: string;
  path: string;
  taskType: string;
  query?: string;
};

function tokenize(value: string) {
  return new Set(
    value
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .map((token) => token.trim())
      .filter(Boolean)
  );
}

export function tokenSimilarity(left: string, right: string) {
  const a = tokenize(left);
  const b = tokenize(right);
  if (a.size === 0 || b.size === 0) {
    return 0;
  }

  let overlap = 0;
  for (const token of a) {
    if (b.has(token)) {
      overlap += 1;
    }
  }

  return overlap / Math.sqrt(a.size * b.size);
}

export function retrieveScopedRules(context: RetrievalContext, rules: RulePatch[]) {
  return rules
    .filter((rule) => scopeMatches(rule, context))
    .sort((a, b) => b.confidence - a.confidence);
}

export function retrieveSimilarFailures(context: RetrievalContext, failures: FailurePattern[], limit = 5) {
  const query = context.query ?? `${context.taskType} ${context.path}`;
  return failures
    .filter((failure) => failure.domain === context.domain && failure.taskType === context.taskType)
    .map((failure) => ({
      failure,
      score: tokenSimilarity(query, `${failure.signature} ${failure.summary}`)
    }))
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function retrieveEpisodicRuns(context: RetrievalContext, runs: WorkflowRun[], limit = 10) {
  return runs
    .filter((run) => run.domain === context.domain && run.taskType === context.taskType)
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, limit);
}

export function retrieveMetaTools(context: RetrievalContext, tools: WorkflowMetaTool[]) {
  return tools.filter((tool) => {
    const pathRegex = new RegExp(`^${tool.scope.pathPattern.replaceAll("*", ".*")}$`);
    return (
      tool.scope.domain === context.domain &&
      tool.scope.taskType === context.taskType &&
      pathRegex.test(context.path)
    );
  });
}
