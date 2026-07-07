import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import { Badge, Button, Card } from "@groundhog/ui";
import { MetricCard } from "../components/metric-card";
import { PageHeader } from "../components/page-header";
import { getDashboardStats } from "../lib/data";

export default function LandingPage() {
  const stats = getDashboardStats();
  const repairLoop = [
    {
      title: "Worker fails with evidence",
      body: "No success claim without validator proof.",
      Icon: ShieldCheck
    },
    {
      title: "Auditor localizes root cause",
      body: "Strict taxonomy, typed rule patch, visible provenance.",
      Icon: Sparkles
    },
    {
      title: "Replay validates learning",
      body: "Rules activate only after sandbox or trace-slice replay.",
      Icon: Workflow
    },
    {
      title: "Retry from checkpoint",
      body: "The same failure becomes less likely next run.",
      Icon: CheckCircle2
    }
  ];

  return (
    <div className="space-y-14">
      <section className="grid min-h-[68vh] items-center gap-8 py-8 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-7">
          <Badge>Groundhog-Day</Badge>
          <div className="space-y-5">
            <h1 className="text-balance text-5xl font-semibold leading-[1.05] text-stone-50 sm:text-6xl lg:text-7xl">
              Governed self-correction for browser agents that keep failing the same way.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-stone-300">
              Worker agents execute fragile workflows. Auditor agents wake only when evidence breaks, classify the root cause,
              propose a typed rule, and replay the failure before the system is allowed to learn.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/demo">
                Watch the repair loop
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/dashboard">Open dashboard</Link>
            </Button>
          </div>
        </div>
        <Card className="heat-haze relative overflow-hidden p-6">
          <div className="absolute right-6 top-6 h-20 w-20 rounded-full bg-cyan-200/10 blur-2xl" />
          <div className="space-y-5">
            {repairLoop.map(({ title, body, Icon }, index) => {
              return (
                <div key={title} className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-amber-200/10 text-amber-100">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-stone-50">
                      {index + 1}. {title}
                    </div>
                    <div className="mt-1 text-sm leading-6 text-stone-300">{body}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Repair rate" value={`${Math.round(stats.repairRate * 100)}%`} detail="Seeded demo repair outcomes" />
        <MetricCard
          label="Replay pass rate"
          value={`${Math.round(stats.replayPassRate * 100)}%`}
          detail="Rules gated by replay"
          tone="oasis"
        />
        <MetricCard label="Active rules" value={`${stats.activeRules}`} detail="Scoped governed rulebook" tone="copper" />
        <MetricCard label="False-success target" value="<1%" detail="Validator-first success policy" />
      </section>

      <PageHeader
        eyebrow="Architecture"
        title="A control plane, execution plane, memory plane, and governance gate in one repo."
        description="The Vercel app runs in demo mode without keys. The optional worker service handles Playwright browser execution locally or on worker infrastructure."
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          ["Control Plane", "Next.js 16 App Router, route handlers, Inngest hooks, and premium trace UI."],
          ["Execution Plane", "Playwright worker with optional Stagehand semantic fallback and domain safelists."],
          ["Memory Plane", "Separate stores for run logs, failure patterns, active rules, and meta-tools."],
          ["Governance Gate", "Schema validation, duplicate detection, risk checks, replay, promotion, and decay."]
        ].map(([title, body]) => (
          <Card key={title}>
            <h3 className="font-semibold text-stone-50">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-stone-300">{body}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
