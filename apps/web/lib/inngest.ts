import { Inngest } from "inngest";
import { runSelfCorrectionDemo } from "@groundhog/agents";

export const inngest = new Inngest({
  id: "groundhog-day",
  name: "Groundhog-Day"
});

export const demoRepairFunction = inngest.createFunction(
  {
    id: "demo-repair",
    name: "Run governed demo repair",
    retries: 2,
    triggers: [{ event: "groundhog/demo.triggered" }]
  },
  async ({ event, step }) => {
    const data = event.data as { scenarioId?: "price-header-alias" | "selector-label-drift" | "modal-loop-guard" };
    const result = await step.run("worker-auditor-replay-loop", () =>
      runSelfCorrectionDemo(data.scenarioId ?? "price-header-alias")
    );

    return {
      runId: result.repairedRun.id,
      status: result.repairedRun.status,
      replayPassed: result.repairedRun.replayOutcome?.passed ?? false
    };
  }
);

export const cronSeededDemoFunction = inngest.createFunction(
  {
    id: "cron-seeded-demo",
    name: "Schedule seeded demo trace",
    retries: 1,
    triggers: [{ cron: "*/30 * * * *" }]
  },
  async ({ step }) => {
    const result = await step.run("generate-seeded-price-repair", () =>
      runSelfCorrectionDemo("price-header-alias")
    );
    return {
      runId: result.repairedRun.id,
      status: result.repairedRun.status
    };
  }
);

export const inngestFunctions = [demoRepairFunction, cronSeededDemoFunction];
