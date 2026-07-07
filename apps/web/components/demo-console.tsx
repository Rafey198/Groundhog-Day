"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Play, RefreshCcw } from "lucide-react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@groundhog/ui";
import type { DemoScenario, WorkflowRun } from "@groundhog/core";
import { TraceTimeline } from "./trace-timeline";

type DemoResponse = {
  scenario: DemoScenario;
  failedRun: WorkflowRun;
  repairedRun: WorkflowRun;
  guard: {
    accepted: boolean;
    reasons: string[];
    riskLevel: string;
  };
};

export function DemoConsole({ scenarios }: { scenarios: DemoScenario[] }) {
  const [scenarioId, setScenarioId] = useState<DemoScenario["id"]>("price-header-alias");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DemoResponse | null>(null);

  const selected = useMemo(
    () => scenarios.find((scenario) => scenario.id === scenarioId) ?? scenarios[0],
    [scenarioId, scenarios]
  );

  async function triggerDemo() {
    setLoading(true);
    const response = await fetch("/api/demo/trigger", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ scenarioId })
    });
    const payload = (await response.json()) as DemoResponse;
    setResult(payload);
    setLoading(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <CardTitle>Self-Correction Demo</CardTitle>
          <CardDescription>
            Trigger a fragile browser workflow and watch the auditor repair loop run in demo mode.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scenarios.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setScenarioId(scenario.id)}
                className={`w-full rounded-lg border p-4 text-left transition ${
                  scenario.id === scenarioId
                    ? "border-amber-200/50 bg-amber-200/10"
                    : "border-white/10 bg-white/[0.04] hover:bg-white/10"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <div className="font-medium text-stone-50">{scenario.title}</div>
                  <Badge variant="muted">{scenario.failureClass}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-stone-300">{scenario.description}</p>
              </button>
            ))}
          </div>
          <Button onClick={triggerDemo} disabled={loading} className="mt-5 w-full" size="lg">
            {loading ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {loading ? "Running governed repair..." : "Trigger failure and repair"}
          </Button>
        </CardContent>
      </Card>
      <div className="space-y-6">
        <Card className="heat-haze">
          <CardHeader>
            <CardTitle>{selected?.title ?? "Demo scenario"}</CardTitle>
            <CardDescription>{selected?.expectedRepair ?? "Select a scenario to begin."}</CardDescription>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  ["Worker", "failed safely"],
                  ["Auditor", result.repairedRun.auditorDiagnosis?.failureClass ?? "classified"],
                  ["Replay", result.repairedRun.replayOutcome?.passed ? "passed" : "failed"],
                  ["Retry", result.repairedRun.status]
                ].map(([label, value], index) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-lg border border-white/10 bg-white/[0.04] p-3"
                  >
                    <div className="text-xs uppercase text-stone-500">{label}</div>
                    <div className="mt-2 text-sm font-medium text-stone-100">{value}</div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-white/15 p-8 text-center text-sm text-stone-400">
                The trace will appear here after you trigger a demo failure.
              </div>
            )}
          </CardContent>
        </Card>
        {result ? <TraceTimeline run={result.repairedRun} /> : null}
      </div>
    </div>
  );
}
