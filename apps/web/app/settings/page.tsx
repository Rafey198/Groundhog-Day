import { getRuntimeSettings } from "@groundhog/core";
import { PageHeader } from "../../components/page-header";
import { SettingsPanel } from "../../components/settings-panel";

export const metadata = {
  title: "Settings"
};

export default function SettingsPage() {
  const settings = getRuntimeSettings();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Runtime Settings"
        title="Models, providers, worker mode, safelists, and danger controls"
        description="Configuration is shown without exposing secrets. In demo mode the app works without API keys or an external worker."
      />
      <SettingsPanel settings={settings} />
    </div>
  );
}
