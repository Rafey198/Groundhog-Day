import { runSelfCorrectionDemo } from "@groundhog/agents";
import { demoScenarioSchema } from "@groundhog/core";

const scenarioIds = demoScenarioSchema.shape.id.options;
const requested = process.argv[2];
const scenarioId = scenarioIds.includes(requested as (typeof scenarioIds)[number])
  ? (requested as (typeof scenarioIds)[number])
  : "price-header-alias";

const result = await runSelfCorrectionDemo(scenarioId);

console.log(
  JSON.stringify(
    {
      scenario: result.scenario.id,
      failedRun: result.failedRun.id,
      repairedRun: result.repairedRun.id,
      status: result.repairedRun.status,
      replayPassed: result.repairedRun.replayOutcome?.passed ?? false,
      rule: result.repairedRun.auditorDiagnosis?.proposedRule.id
    },
    null,
    2
  )
);
