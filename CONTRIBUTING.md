# Contributing

Thanks for helping improve Groundhog-Day.

## Development

```bash
npm install
npm run dev
```

Before opening a pull request:

```bash
npm run lint
npm run typecheck
npm run test:unit
npm run test:integration
npm run build:web
```

## Code Style

- Keep TypeScript strict.
- Use zod schemas for runtime boundaries.
- Prefer scoped, deterministic rules over broad agent memories.
- Do not add raw free-form reflections to active memory.
- Add tests for rule guard, retrieval, promotion, and replay behavior when changing governance logic.

## Pull Requests

Include:

- summary of behavior changes
- screenshots for UI changes
- test commands run
- migration notes if the data model changes
