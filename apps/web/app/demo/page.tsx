import { demoScenarios } from "@groundhog/core";
import { DemoConsole } from "../../components/demo-console";
import { PageHeader } from "../../components/page-header";

export const metadata = {
  title: "Demo"
};

export default function DemoPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Seeded Failure Lab"
        title="Trigger the failure loop on purpose"
        description="Run a reproducible browser-workflow failure, then watch Worker failure, Auditor diagnosis, replay validation, and checkpoint retry."
      />
      <DemoConsole scenarios={demoScenarios} />
    </div>
  );
}
