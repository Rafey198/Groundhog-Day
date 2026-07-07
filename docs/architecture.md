# Architecture

Groundhog-Day is split into four planes.

## Control Plane

`apps/web` is the Vercel app. It uses Next.js 16 App Router, TypeScript, route handlers, React Server Components where practical, and client components for charts, command palette, trace animation, and the React Three Fiber desert scene.

Route handlers expose:

- `/api/runs`
- `/api/runs/[id]`
- `/api/rules`
- `/api/benchmarks`
- `/api/settings`
- `/api/demo/trigger`
- `/api/inngest`

## Durable Orchestration

Inngest functions live in `apps/web/lib/inngest.ts`.

- `demo-repair`: runs Worker -> Auditor -> replay for a requested demo scenario.
- `cron-seeded-demo`: scheduled seeded repair task.

Production jobs should persist step logs and checkpoints to Postgres so replay and retries are idempotent.

## Execution Plane

`apps/worker` is the optional Playwright worker. It supports:

- domain safelist enforcement
- dry-run mode
- browser mode
- optional Stagehand semantic fallback adapter
- replay CLI

The worker is intentionally separate because long-running browser sessions are not a great fit for Vercel serverless functions.

## Memory Plane

The data model separates:

1. Episodic run logs
2. Normalized failure patterns
3. Governed active rulebook
4. Reusable workflow/meta-tools

Raw free-form reflections are never promoted directly into active memory. A rule must be typed, scoped, provenance-backed, guard-checked, and replay-validated.

## Governance Gate

The rule guard validates:

- zod schema
- scope
- provenance
- confidence floor
- duplicate detection
- conflict detection
- risk level
- high-risk approval stubs

Replay decides activation:

- replay passes: candidate becomes active
- repeated replay success: candidate becomes a promotion candidate or promoted meta-tool
- replay fails: candidate becomes quarantined
- regression evidence: active rule decays into quarantine

## Observability

The trace schema captures:

- run events
- spans
- validator results
- screenshot metadata
- DOM snapshots
- input/output metadata
- auditor diagnoses
- replay outcomes

All demo traces use the same typed structures that production persistence should store.
