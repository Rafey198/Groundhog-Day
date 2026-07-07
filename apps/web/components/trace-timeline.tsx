"use client";

import { motion } from "motion/react";
import { CheckCircle2, CircleAlert, RadioTower, RefreshCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@groundhog/ui";
import type { RunEvent, ValidatorResult, WorkflowRun } from "@groundhog/core";

function iconFor(event: RunEvent) {
  if (event.type.includes("failed") || event.type === "run_failed") {
    return CircleAlert;
  }
  if (event.type.includes("replay") || event.type === "checkpoint_retry") {
    return RefreshCcw;
  }
  if (event.type.includes("succeeded") || event.type.includes("passed")) {
    return CheckCircle2;
  }
  return RadioTower;
}

export function TraceTimeline({ run }: { run: WorkflowRun }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Replayable Trace Timeline</CardTitle>
        <CardDescription>Each event is stored with typed metadata, validator state, and span correlation.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-4">
          <div className="absolute bottom-4 left-5 top-4 w-px bg-gradient-to-b from-amber-200/70 via-cyan-200/40 to-transparent" />
          {run.events.map((event, index) => {
            const Icon = iconFor(event);
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="relative flex gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-amber-200/30 bg-stone-950 text-amber-100">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-stone-50">{event.title}</h3>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-stone-400">{event.type}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-stone-300">{event.summary}</p>
                  <div className="mt-2 text-xs text-stone-500">{new Date(event.ts).toLocaleString()}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export function ValidatorPanel({ validators }: { validators: ValidatorResult[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Validator Evidence</CardTitle>
        <CardDescription>Worker success requires concrete post-condition proof.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {validators.map((validator) => (
            <div key={validator.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="font-medium text-stone-100">{validator.description}</div>
                <span className={validator.passed ? "text-emerald-200" : "text-red-200"}>
                  {validator.passed ? "passed" : "failed"}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {validator.evidence.map((item) => (
                  <span key={item} className="rounded-full bg-white/10 px-2 py-1 text-xs text-stone-300">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
