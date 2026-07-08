"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Bot, CheckCircle2, CircleAlert, FlaskConical, Play, RefreshCcw, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@groundhog/ui";
import type { LiveAgentEvent } from "@groundhog/agents";

const starterCommands = [
  "Test a product table where Price changed to Current Price and validate extraction.",
  "Check a changed Export report button and show how the agents repair selector drift.",
  "Run a modal loop failure and prove the validator stops repeated no-progress clicks."
];

function agentTone(agent: LiveAgentEvent["agent"]) {
  const tones: Record<LiveAgentEvent["agent"], string> = {
    orchestrator: "border-amber-200/30 bg-amber-200/10 text-amber-100",
    worker: "border-cyan-200/30 bg-cyan-200/10 text-cyan-100",
    validator: "border-emerald-200/30 bg-emerald-200/10 text-emerald-100",
    auditor: "border-orange-200/30 bg-orange-200/10 text-orange-100",
    rule_guard: "border-purple-200/30 bg-purple-200/10 text-purple-100",
    replay: "border-sky-200/30 bg-sky-200/10 text-sky-100",
    retry: "border-amber-200/30 bg-amber-200/10 text-amber-100",
    result: "border-white/20 bg-white/10 text-stone-100"
  };
  return tones[agent];
}

function statusIcon(status: LiveAgentEvent["status"]) {
  if (status === "ready" || status === "passed") {
    return CheckCircle2;
  }
  if (status === "failed") {
    return CircleAlert;
  }
  if (status === "improving") {
    return RefreshCcw;
  }
  return Bot;
}

async function readEventStream(response: Response, onEvent: (event: LiveAgentEvent) => void) {
  if (!response.body) {
    throw new Error("Live agent stream did not return a readable body.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      const line = chunk
        .split("\n")
        .find((part) => part.startsWith("data:"));
      if (!line) {
        continue;
      }

      const parsed = JSON.parse(line.slice(5).trim()) as LiveAgentEvent | { type: string };
      if ("agent" in parsed) {
        onEvent(parsed);
      }
    }
  }
}

export function LiveAgentConsole() {
  const [command, setCommand] = useState(starterCommands[0] ?? "");
  const [maxIterations, setMaxIterations] = useState(4);
  const [qualityTarget, setQualityTarget] = useState(0.94);
  const [events, setEvents] = useState<LiveAgentEvent[]>([]);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalEvent = useMemo(() => [...events].reverse().find((event) => event.agent === "result"), [events]);
  const bestScore = finalEvent?.qualityScore ?? Math.max(0, ...events.map((event) => event.qualityScore ?? 0));

  async function runCommand() {
    setRunning(true);
    setError(null);
    setEvents([]);

    try {
      const response = await fetch("/api/agent-lab/stream", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          command,
          maxIterations,
          qualityTarget
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Live agent stream failed.");
      }

      await readEventStream(response, (event) => {
        setEvents((current) => [...current, event]);
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unknown live agent error");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
      <Card>
        <CardHeader>
          <CardTitle>Command Input</CardTitle>
          <CardDescription>
            Give the agents anything to test. The loop streams each role live and keeps improving until the quality gate passes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            className="min-h-40 w-full resize-y rounded-lg border border-white/10 bg-stone-950/70 p-4 text-sm leading-6 text-stone-100 outline-none ring-amber-200/0 transition placeholder:text-stone-500 focus:ring-2 focus:ring-amber-200/30"
            placeholder="Describe the workflow, website, data task, expected result, or failure you want to test."
          />
          <div className="mt-4 space-y-3">
            {starterCommands.map((starter) => (
              <button
                key={starter}
                type="button"
                onClick={() => setCommand(starter)}
                className="w-full rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-xs leading-5 text-stone-300 transition hover:bg-white/10"
              >
                {starter}
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <span className="text-xs uppercase text-stone-500">Loop budget</span>
              <input
                type="range"
                min={1}
                max={5}
                value={maxIterations}
                onChange={(event) => setMaxIterations(Number(event.target.value))}
                className="mt-3 w-full accent-amber-300"
              />
              <span className="text-sm text-stone-200">{maxIterations} iterations</span>
            </label>
            <label className="block rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <span className="text-xs uppercase text-stone-500">Quality gate</span>
              <input
                type="range"
                min={70}
                max={99}
                value={Math.round(qualityTarget * 100)}
                onChange={(event) => setQualityTarget(Number(event.target.value) / 100)}
                className="mt-3 w-full accent-cyan-300"
              />
              <span className="text-sm text-stone-200">{Math.round(qualityTarget * 100)}% ready</span>
            </label>
          </div>
          <Button onClick={runCommand} disabled={running || command.trim().length < 3} className="mt-5 w-full" size="lg">
            {running ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {running ? "Agents are working..." : "Run live agent loop"}
          </Button>
          <div className="mt-4 rounded-lg border border-amber-200/15 bg-amber-200/10 p-3 text-xs leading-5 text-amber-50/80">
            Secrets are never shown here. Configure API keys in local ignored env files or Vercel environment variables.
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-amber-300 via-cyan-300 to-orange-300" />
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <CardTitle>Live Agent Workbench</CardTitle>
                <CardDescription>
                  Worker, Validator, Auditor, Rule Guard, Replay, and Retry events appear as they stream.
                </CardDescription>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-right">
                <div className="text-xs uppercase text-stone-500">Best score</div>
                <div className="text-2xl font-semibold text-cyan-100">{Math.round(bestScore * 100)}%</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="rounded-lg border border-red-300/20 bg-red-400/10 p-4 text-sm text-red-100">{error}</div>
            ) : null}
            {events.length === 0 && !running ? (
              <div className="rounded-lg border border-dashed border-white/15 p-10 text-center text-sm text-stone-400">
                No run yet. Send a command and the agents will light up here.
              </div>
            ) : null}
            <div className="space-y-3">
              {events.map((event, index) => {
                const Icon = statusIcon(event.status);
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.015, 0.18) }}
                    className="rounded-lg border border-white/10 bg-white/[0.04] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 gap-3">
                        <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border ${agentTone(event.agent)}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-medium text-stone-50">{event.title}</h3>
                            <Badge variant={event.status === "failed" ? "danger" : event.status === "ready" ? "success" : "muted"}>
                              {event.agent.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm leading-6 text-stone-300">{event.summary}</p>
                        </div>
                      </div>
                      <div className="text-right text-xs text-stone-500">
                        <div>iteration {event.iteration}</div>
                        {event.qualityScore ? <div>{Math.round(event.qualityScore * 100)}%</div> : null}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {finalEvent ? (
          <Card className={finalEvent.status === "ready" ? "border-emerald-300/30" : "border-orange-300/30"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {finalEvent.status === "ready" ? <ShieldCheck className="h-5 w-5 text-emerald-200" /> : <FlaskConical className="h-5 w-5 text-orange-200" />}
                {finalEvent.title}
              </CardTitle>
              <CardDescription>{finalEvent.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/30 p-4 text-xs leading-5 text-stone-300">
                {JSON.stringify(finalEvent.payload, null, 2)}
              </pre>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
