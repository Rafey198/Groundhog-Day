import { LiveAgentConsole } from "../../components/live-agent-console";
import { PageHeader } from "../../components/page-header";

export const metadata = {
  title: "Agent Lab"
};

export default function AgentLabPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Live Agent Lab"
        title="Give the system any command and watch every agent work"
        description="The live loop streams Worker plans, validator checks, Auditor diagnoses, rule guard decisions, replay validation, checkpoint retries, and final readiness."
      />
      <LiveAgentConsole />
    </div>
  );
}
