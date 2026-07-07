"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, Label, Switch } from "@groundhog/ui";
import type { RuntimeSettings } from "@groundhog/core";

export function SettingsPanel({ settings }: { settings: RuntimeSettings }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>AI Runtime</CardTitle>
          <CardDescription>OpenAI-first provider settings. Blank keys keep the app in demo mode.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              ["Provider", settings.provider],
              ["Worker model", settings.workerModel],
              ["Auditor model", settings.auditorModel],
              ["Worker mode", settings.workerMode]
            ].map(([label, value]) => (
              <label key={label} className="block">
                <span className="text-sm text-stone-300">{label}</span>
                <input
                  readOnly
                  value={value}
                  className="mt-2 w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-100 outline-none"
                />
              </label>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Governance Toggles</CardTitle>
          <CardDescription>Dangerous actions stay stubbed until explicitly approved.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              ["Demo mode", settings.demoMode],
              ["Dry run", settings.dryRun],
              ["Human approval required", settings.humanApprovalRequired],
              ["Danger writes enabled", settings.dangerAllowWrites]
            ].map(([label, checked]) => (
              <div key={String(label)} className="flex items-center justify-between rounded-lg border border-white/10 p-3">
                <Label>{label}</Label>
                <Switch checked={Boolean(checked)} disabled aria-label={String(label)} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Domain Safelist</CardTitle>
          <CardDescription>Browser actions are denied outside these domains unless code changes promote the domain.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {settings.domainSafelist.map((domain) => (
              <span key={domain} className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-3 py-1 text-sm text-cyan-50">
                {domain}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
