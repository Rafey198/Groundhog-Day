import { Card } from "@groundhog/ui";

export function MetricCard({
  label,
  value,
  detail,
  tone = "amber"
}: {
  label: string;
  value: string;
  detail: string;
  tone?: "amber" | "oasis" | "copper";
}) {
  const toneClass =
    tone === "oasis"
      ? "text-cyan-100"
      : tone === "copper"
        ? "text-orange-100"
        : "text-amber-100";

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/70 to-transparent" />
      <div className="text-sm text-stone-400">{label}</div>
      <div className={`mt-3 text-3xl font-semibold ${toneClass}`}>{value}</div>
      <div className="mt-2 text-sm leading-6 text-stone-400">{detail}</div>
    </Card>
  );
}
