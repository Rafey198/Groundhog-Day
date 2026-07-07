import { Card } from "@groundhog/ui";
import { BenchmarkBarChart } from "../../components/metrics-chart";
import { PageHeader } from "../../components/page-header";
import { getBenchmarkData } from "../../lib/data";

export const metadata = {
  title: "Benchmarks"
};

export default function BenchmarksPage() {
  const { results, report } = getBenchmarkData();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Evaluation Harness"
        title="Internal repair benchmark"
        description="Compare baseline worker, local recovery, auditor without replay, and auditor with replay-validated rules."
      />
      <BenchmarkBarChart results={results} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {results.map((result) => (
          <Card key={result.variant}>
            <div className="text-sm uppercase text-stone-500">{result.variant.replaceAll("_", " ")}</div>
            <div className="mt-3 text-3xl font-semibold text-stone-50">{Math.round(result.taskSuccessRate * 100)}%</div>
            <div className="mt-2 text-sm text-stone-400">task success rate</div>
            <dl className="mt-5 space-y-2 text-sm text-stone-300">
              <div className="flex justify-between gap-4">
                <dt>Repair success</dt>
                <dd>{Math.round(result.repairSuccessRate * 100)}%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>False success</dt>
                <dd>{Math.round(result.catastrophicFalseSuccessRate * 100)}%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Replay pass</dt>
                <dd>{Math.round(result.replayPassRate * 100)}%</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Latency</dt>
                <dd>{(result.latencyMs / 1000).toFixed(1)}s</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
      <Card>
        <div className="text-sm uppercase text-stone-500">Result</div>
        <p className="mt-2 text-lg text-stone-100">{report.summary}</p>
        <p className="mt-2 text-sm text-stone-400">Winner: {report.winner.replaceAll("_", " ")}</p>
      </Card>
    </div>
  );
}
