import { MetricCard } from "../../components/metric-card";
import { PageHeader } from "../../components/page-header";
import { RepairTrendChart } from "../../components/metrics-chart";
import { RunTable } from "../../components/run-table";
import { getDashboardStats, getRecentRuns } from "../../lib/data";

export const metadata = {
  title: "Dashboard"
};

export default function DashboardPage() {
  const stats = getDashboardStats();
  const runs = getRecentRuns();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Control Plane"
        title="Repair operations dashboard"
        description="Recent runs, active rules, recurrence, replay health, and time-to-recovery in one operational view."
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Recent runs" value={`${stats.totalRuns}`} detail={`${stats.repaired} repaired, ${stats.failed} still failed`} />
        <MetricCard
          label="Repair rate"
          value={`${Math.round(stats.repairRate * 100)}%`}
          detail="Runs repaired through auditor loop"
          tone="oasis"
        />
        <MetricCard
          label="Avg time to recovery"
          value={`${stats.averageTimeToRecoverySeconds}s`}
          detail="Checkpoint retry included"
          tone="copper"
        />
        <MetricCard
          label="Recurrence"
          value={`${Math.round(stats.failureRecurrenceRate * 100)}%`}
          detail="After replay-validated rules"
        />
      </section>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <RepairTrendChart />
        <RunTable runs={runs} />
      </div>
    </div>
  );
}
