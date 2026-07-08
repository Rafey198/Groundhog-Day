"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { Activity, Bot, BookOpen, Gauge, Home, Settings, Sparkles } from "lucide-react";
import { Button } from "@groundhog/ui";
import { CommandPalette } from "./command-palette";

const DesertBackdrop = dynamic(
  () => import("./desert-backdrop").then((module) => module.DesertBackdrop),
  {
    ssr: false,
    loading: () => <StaticDesertBackdrop />
  }
);

const nav = [
  { href: "/", label: "Story", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/rulebook", label: "Rulebook", icon: BookOpen },
  { href: "/benchmarks", label: "Benchmarks", icon: Activity },
  { href: "/agent-lab", label: "Agent Lab", icon: Bot },
  { href: "/demo", label: "Demo", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings }
];

function StaticDesertBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(246,197,111,0.18),transparent_34rem),linear-gradient(180deg,#160d12,#25140b_56%,#100b08)]" />
      <div className="absolute bottom-0 h-1/2 w-full bg-[radial-gradient(120%_80%_at_50%_100%,rgba(138,84,43,0.8),transparent_58%)]" />
      <div className="dune-line absolute bottom-24 left-0 h-px w-full opacity-70" />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen overflow-hidden">
      <DesertBackdrop />
      <CommandPalette />
      <header className="sticky top-0 z-40 border-b border-white/10 bg-stone-950/56 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-md border border-amber-200/30 bg-amber-200/10 text-amber-100 shadow-[0_0_30px_rgba(246,197,111,0.2)]">
              GD
            </div>
            <div>
              <div className="text-sm font-semibold text-stone-50">Groundhog-Day</div>
              <div className="text-xs text-stone-400">Adversarial repair runtime</div>
            </div>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-stone-300 transition hover:bg-white/10 hover:text-stone-50"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="secondary">
              <Link href="/runs/run-price-001">Trace Viewer</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/demo">Run Demo</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-10">{children}</main>
    </div>
  );
}
