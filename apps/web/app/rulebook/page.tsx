import { PageHeader } from "../../components/page-header";
import { RulebookList } from "../../components/rulebook-list";
import { getRules } from "../../lib/data";

export const metadata = {
  title: "Rulebook"
};

export default function RulebookPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Governance"
        title="Active, quarantined, expired, and promoted rules"
        description="Every rule shows scope, confidence, provenance, risk, validator requirements, promotion status, and quarantine evidence."
      />
      <RulebookList rules={getRules()} />
    </div>
  );
}
