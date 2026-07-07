"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Tabs, TabsContent, TabsList, TabsTrigger } from "@groundhog/ui";
import type { RulePatch, RuleStatus } from "@groundhog/core";
import { RuleStatusPill } from "./status-pill";

const groups: Array<{ value: RuleStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "quarantined", label: "Quarantined" },
  { value: "expired", label: "Expired" },
  { value: "promoted", label: "Promoted" }
];

function RuleCard({ rule }: { rule: RulePatch }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-stone-50">{rule.title}</h3>
            <RuleStatusPill status={rule.status} />
          </div>
          <p className="mt-2 text-sm leading-6 text-stone-300">{rule.remedy.description}</p>
        </div>
        <div className="rounded-md border border-amber-200/20 bg-amber-200/10 px-3 py-2 text-right">
          <div className="text-xs uppercase text-amber-100/70">confidence</div>
          <div className="text-lg font-semibold text-amber-100">{Math.round(rule.confidence * 100)}%</div>
        </div>
      </div>
      <div className="mt-4 grid gap-3 text-sm text-stone-300 md:grid-cols-3">
        <div>
          <div className="text-xs uppercase text-stone-500">Scope</div>
          {rule.scope.domain}
          {rule.scope.pathPattern}
        </div>
        <div>
          <div className="text-xs uppercase text-stone-500">Trigger</div>
          {rule.trigger.failureClass.replaceAll("_", " ")}
        </div>
        <div>
          <div className="text-xs uppercase text-stone-500">Risk</div>
          {rule.riskLevel}
        </div>
      </div>
      <div className="mt-4 rounded-md border border-cyan-200/15 bg-cyan-200/5 p-3">
        <div className="text-xs uppercase text-cyan-100/70">Validator</div>
        <div className="mt-1 text-sm text-cyan-50">{rule.validator.description}</div>
      </div>
      {rule.quarantineReason ? (
        <div className="mt-3 rounded-md border border-red-300/20 bg-red-400/10 p-3 text-sm text-red-100">
          {rule.quarantineReason}
        </div>
      ) : null}
    </div>
  );
}

export function RulebookList({ rules }: { rules: RulePatch[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Governed Rulebook</CardTitle>
        <CardDescription>Only replay-validated, scoped, non-conflicting rules can activate.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all">
          <TabsList>
            {groups.map((group) => (
              <TabsTrigger key={group.value} value={group.value}>
                {group.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {groups.map((group) => {
            const filtered = group.value === "all" ? rules : rules.filter((rule) => rule.status === group.value);
            return (
              <TabsContent key={group.value} value={group.value}>
                <div className="space-y-4">
                  {filtered.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-white/15 p-8 text-center text-sm text-stone-400">
                      No rules in this state yet.
                    </div>
                  ) : (
                    filtered.map((rule) => <RuleCard key={rule.id} rule={rule} />)
                  )}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
