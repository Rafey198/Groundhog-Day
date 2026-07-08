"use client";

import { useEffect, useState } from "react";
import { Command } from "cmdk";
import Link from "next/link";
import { Search } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Open dashboard", hint: "Runs, repairs, recurrence" },
  { href: "/runs/run-price-001", label: "Open price repair trace", hint: "Timeline and replay" },
  { href: "/rulebook", label: "Browse rulebook", hint: "Active and quarantined rules" },
  { href: "/benchmarks", label: "View benchmarks", hint: "Compare runtime variants" },
  { href: "/agent-lab", label: "Open live agent lab", hint: "Stream every agent step" },
  { href: "/demo", label: "Trigger demo repair", hint: "Auditor and replay loop" },
  { href: "/settings", label: "Open settings", hint: "Models, worker mode, safelist" }
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
      <Command
        className="mx-auto mt-24 max-w-xl overflow-hidden rounded-lg border border-white/10 bg-stone-950/92 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-amber-200" />
          <Command.Input
            autoFocus
            placeholder="Search commands..."
            className="w-full bg-transparent text-sm text-stone-100 outline-none placeholder:text-stone-500"
          />
        </div>
        <Command.List className="max-h-80 overflow-y-auto p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-stone-400">No command found.</Command.Empty>
          {items.map((item) => (
            <Command.Item key={item.href} value={item.label} className="rounded-md px-3 py-2 aria-selected:bg-white/10">
              <Link href={item.href} className="block" onClick={() => setOpen(false)}>
                <div className="text-sm text-stone-100">{item.label}</div>
                <div className="text-xs text-stone-500">{item.hint}</div>
              </Link>
            </Command.Item>
          ))}
        </Command.List>
      </Command>
    </div>
  );
}
