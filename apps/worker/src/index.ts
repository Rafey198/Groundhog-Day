import { runSelfCorrectionDemo } from "@groundhog/agents";
import { runBrowserWorkflow } from "./browser-runner";

const result = await runSelfCorrectionDemo("price-header-alias");
const workflow = await runBrowserWorkflow(
  result.scenario,
  result.repairedRun.auditorDiagnosis?.proposedRule,
  {
    dryRun: process.env.GROUNDHOG_WORKER_MODE !== "browser"
  }
);

console.log(
  JSON.stringify(
    {
      service: "groundhog-worker",
      mode: workflow.mode,
      ok: workflow.ok,
      evidence: workflow.evidence,
      demoRun: result.repairedRun.id,
      replayPassed: result.repairedRun.replayOutcome?.passed ?? false
    },
    null,
    2
  )
);
