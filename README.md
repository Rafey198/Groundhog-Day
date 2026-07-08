# Groundhog-Day

Groundhog-Day is a governed adversarial self-correction runtime for fragile browser workflows. It pairs a Worker Agent that executes browser/data tasks with an Auditor Agent that activates only when the Worker fails, stops early, loops, or claims success without validator evidence.

The app runs in demo mode with no API keys. Demo mode includes seeded traces, rulebook entries, benchmark data, and a visible repair loop:

Worker failure -> Auditor diagnosis -> typed rule patch -> rule guard -> replay validation -> checkpoint retry.

## Architecture

```mermaid
flowchart LR
  UI["Next.js 16 control plane"] --> API["Route Handlers"]
  API --> Inngest["Inngest durable orchestration"]
  Inngest --> Worker["Worker Agent"]
  Worker --> Browser["Playwright worker service"]
  Worker --> Validators["Post-condition validators"]
  Validators -->|failure evidence| Auditor["Auditor Agent"]
  Auditor --> Guard["Deterministic rule guard"]
  Guard --> Replay["Sandbox or trace-slice replay"]
  Replay --> Rulebook["Governed active rulebook"]
  Rulebook --> Worker
  API --> Memory["Postgres jsonb + pgvector stores"]
```

## Repo Layout

- `apps/web`: Next.js App Router app deployable to Vercel.
- `apps/worker`: optional browser execution and replay worker using Playwright.
- `packages/agents`: Worker and Auditor prompts, provider abstraction, demo runtime, replay validator.
- `packages/core`: shared schemas, trace types, rule guard, memory retrieval, seed data, database utilities.
- `packages/ui`: shadcn-style UI primitives.
- `infra`: local Postgres and migrations.
- `docs`: architecture and research notes.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The app starts in demo mode if `OPENAI_API_KEY` is missing. This is intentional for Vercel previews and clean clones.

## Useful Commands

```bash
npm run dev               # web app
npm run dev:worker        # optional worker service in demo/dry-run mode
npm run build:web         # Vercel-targeted build
npm run build             # all workspaces
npm run typecheck
npm run lint
npm run test:unit
npm run test:integration
npm run test:e2e
npm run seed
npm run benchmark
npm run worker:replay
```

## Live Agent Lab

Open `/agent-lab` to give the system an arbitrary command and watch the governed loop stream live:

1. Orchestrator retrieves scoped memory.
2. Worker emits JSON step intents and executes.
3. Validator blocks or accepts success based on post-condition evidence.
4. Auditor classifies failures and proposes typed rule patches.
5. Rule Guard checks schema, provenance, risk, duplicates, and conflicts.
6. Replay validates safe candidates.
7. Retry resumes from checkpoint until the quality gate passes or the bounded loop stops safely.

Local API keys belong only in ignored files such as `.env` or `apps/web/.env.local`. For Vercel, set `OPENAI_API_KEY` and model variables in Project Settings → Environment Variables.

## Demo Flow

1. Open `/demo`.
2. Choose `Product table header drift`.
3. Trigger the failure.
4. Watch the Worker fail safely on a missing `Price` header.
5. Watch the Auditor classify `table_alias_mismatch`.
6. The rule guard validates schema, scope, provenance, risk, duplicates, and conflicts.
7. Replay passes, the rule activates, and the retry succeeds from checkpoint.

Seeded scenarios:

- `price-header-alias`: `Price` changes to `Current Price`.
- `selector-label-drift`: a brittle export selector disappears after button copy changes.
- `modal-loop-guard`: repeated modal clicks are caught by the loop validator and quarantined after replay fails.

## Environment Variables

See `.env.example` for the complete list.

Required for real AI calls:

- `OPENAI_API_KEY`
- `OPENAI_WORKER_MODEL`
- `OPENAI_AUDITOR_MODEL`
- `OPENAI_EMBEDDING_MODEL`

Required for Postgres:

- `DATABASE_URL`
- `PGVECTOR_ENABLED`

Worker and governance:

- `GROUNDHOG_WORKER_MODE`
- `GROUNDHOG_DRY_RUN`
- `WORKER_BASE_URL`
- `DOMAIN_SAFELIST`
- `HUMAN_APPROVAL_REQUIRED`
- `WORKER_SHARED_SECRET`

Inngest:

- `INNGEST_EVENT_KEY`
- `INNGEST_SIGNING_KEY`

Optional:

- `STAGEHAND_ENABLED`
- `STAGEHAND_API_KEY`

## Database

```bash
npm run db:setup
npm run db:migrate
```

`docker-compose` starts Postgres with pgvector. The migration creates separate stores for episodic runs, normalized failure patterns, governed rules, replay outcomes, DOM snapshots, screenshot metadata, and workflow meta-tools.

## Vercel Deployment

Deploy `apps/web` as the Vercel root directory. The root `vercel.json` is written for that project-root setting and expects the Next output at `.next`.

Suggested Vercel settings:

- Framework preset: Next.js
- Root directory: `apps/web`
- Install command: `npm install`
- Build command: `npm run build:web`
- Output directory: `.next`

For demo-only deployment, set:

```bash
NEXT_PUBLIC_DEMO_MODE=true
GROUNDHOG_DEMO_MODE=true
GROUNDHOG_WORKER_MODE=demo
GROUNDHOG_DRY_RUN=true
```

For production AI mode, add the OpenAI, Inngest, database, domain safelist, and worker shared secret variables from `.env.example`.

If the browser worker is not deployed, keep `GROUNDHOG_WORKER_MODE=demo` or `dry-run`. The UI clearly labels demo mode through settings and seeded data.

## Screenshots

Launch placeholders:

- `docs/screenshots/landing.png`
- `docs/screenshots/dashboard.png`
- `docs/screenshots/trace-viewer.png`
- `docs/screenshots/demo-repair.png`

## Security

Groundhog-Day includes:

- domain safelist checks for browser actions
- dry-run mode by default
- human approval stubs for high-risk rules
- visible rule provenance
- quarantine state for replay failures
- settings writes blocked until a real approval-backed store exists
- basic demo API rate limiting

See `SECURITY.md`.

## Roadmap

- Persist demo seed data to Postgres through a real migration runner.
- Add hosted worker deployment recipes.
- Add OpenAI structured output schemas backed by provider-native JSON schema.
- Promote repeatedly successful rules into deterministic workflow tools.
- Add regression decay jobs that deactivate rules after negative evidence.

## Git

Remote:

```bash
git remote add origin https://github.com/Rafey198/Groundhog-Day.git
git push -u origin main
git push -u origin deep-research
```

## License

MIT
