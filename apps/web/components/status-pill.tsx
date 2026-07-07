import { Badge } from "@groundhog/ui";
import type { RuleStatus, WorkflowRun } from "@groundhog/core";

export function RunStatusPill({ status }: { status: WorkflowRun["status"] }) {
  const variant =
    status === "succeeded" || status === "repaired"
      ? "success"
      : status === "failed"
        ? "danger"
        : status === "running"
          ? "warning"
          : "muted";

  return <Badge variant={variant}>{status}</Badge>;
}

export function RuleStatusPill({ status }: { status: RuleStatus }) {
  const variant =
    status === "active" || status === "promoted"
      ? "success"
      : status === "quarantined"
        ? "danger"
        : status === "expired"
          ? "muted"
          : "warning";

  return <Badge variant={variant}>{status}</Badge>;
}
