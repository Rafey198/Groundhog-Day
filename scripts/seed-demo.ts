import { demoScenarios, seededFailurePatterns, seededRules, seededRuns } from "@groundhog/core";

console.log(
  JSON.stringify(
    {
      message: "Seed data is bundled for demo mode. Persist it to Postgres from packages/core/src/seed.ts when connecting a database.",
      runs: seededRuns.length,
      rules: seededRules.length,
      failurePatterns: seededFailurePatterns.length,
      scenarios: demoScenarios.map((scenario) => scenario.id)
    },
    null,
    2
  )
);
