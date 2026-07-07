import Link from "next/link";
import { Card } from "@groundhog/ui";
import type { WorkflowRun } from "@groundhog/core";
import { RunStatusPill } from "./status-pill";

export function RunTable({ runs }: { runs: WorkflowRun[] }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className="text-base font-semibold text-stone-50">Recent Runs</h2>
        <p className="text-sm text-stone-400">Replayable traces with validator evidence and repair outcomes.</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-white/5 text-xs uppercase text-stone-400">
            <tr>
              <th className="px-5 py-3 font-medium">Run</th>
              <th className="px-5 py-3 font-medium">Task</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Recovered By</th>
              <th className="px-5 py-3 font-medium">Started</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {runs.map((run) => (
              <tr key={run.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4">
                  <Link href={`/runs/${run.id}`} className="font-medium text-amber-100 hover:text-amber-50">
                    {run.title}
                  </Link>
                  <div className="text-xs text-stone-500">{run.id}</div>
                </td>
                <td className="px-5 py-4 text-stone-300">{run.taskType.replaceAll("_", " ")}</td>
                <td className="px-5 py-4">
                  <RunStatusPill status={run.status} />
                </td>
                <td className="px-5 py-4 text-stone-300">{run.recoveredByRuleId ?? "None"}</td>
                <td className="px-5 py-4 text-stone-400">{new Date(run.startedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
