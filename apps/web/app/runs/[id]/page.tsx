import { notFound } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@groundhog/ui";
import { getRunById } from "@groundhog/core";
import { MetricCard } from "../../../components/metric-card";
import { PageHeader } from "../../../components/page-header";
import { RunStatusPill } from "../../../components/status-pill";
import { TraceTimeline, ValidatorPanel } from "../../../components/trace-timeline";

export const metadata = {
  title: "Run Detail"
};

export default async function RunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRunById(id);

  if (!run) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Trace Viewer"
        title={run.title}
        description="Timeline, spans, validators, screenshots metadata, DOM snapshots, auditor diagnosis, replay outcome, and checkpoint retry result."
        action={<RunStatusPill status={run.status} />}
      />
      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Events" value={`${run.events.length}`} detail="Replayable structured events" />
        <MetricCard label="Validators" value={`${run.validators.length}`} detail="Post-condition checks" tone="oasis" />
        <MetricCard label="Screenshots" value={`${run.screenshots.length}`} detail="Metadata recorded" tone="copper" />
        <MetricCard label="Cost" value={`$${run.costUsd.toFixed(2)}`} detail={run.mode === "demo" ? "Demo mode" : "Provider usage"} />
      </section>
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <TraceTimeline run={run} />
        <div className="space-y-6">
          <ValidatorPanel validators={run.validators} />
          <Card>
            <CardHeader>
              <CardTitle>Auditor Diagnosis</CardTitle>
              <CardDescription>Root cause and proposed rule provenance.</CardDescription>
            </CardHeader>
            <CardContent>
              {run.auditorDiagnosis ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                    <div className="text-xs uppercase text-stone-500">Failure class</div>
                    <div className="mt-1 text-lg font-semibold text-amber-100">
                      {run.auditorDiagnosis.failureClass.replaceAll("_", " ")}
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-stone-300">{run.auditorDiagnosis.rootCause}</p>
                  <div className="rounded-md border border-cyan-200/15 bg-cyan-200/5 p-3 text-sm text-cyan-50">
                    Rule: {run.auditorDiagnosis.proposedRule.title}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-white/15 p-8 text-center text-sm text-stone-400">
                  This run did not invoke the auditor.
                </div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Replay Outcome</CardTitle>
              <CardDescription>Rule activation is gated by replay proof.</CardDescription>
            </CardHeader>
            <CardContent>
              {run.replayOutcome ? (
                <div className="space-y-3 text-sm text-stone-300">
                  <div className={run.replayOutcome.passed ? "text-emerald-200" : "text-red-200"}>
                    {run.replayOutcome.passed ? "Replay passed" : "Replay failed"}
                  </div>
                  <p>{run.replayOutcome.reason}</p>
                  <div className="flex flex-wrap gap-2">
                    {run.replayOutcome.evidence.map((item) => (
                      <span key={item} className="rounded-full bg-white/10 px-2 py-1 text-xs">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-white/15 p-8 text-center text-sm text-stone-400">
                  No replay was needed.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
