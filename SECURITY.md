# Security Policy

## Supported Versions

This project is pre-1.0. Security fixes are accepted on `main`.

## Reporting

Please open a private security advisory or contact the repository owner before publishing exploit details.

## Runtime Controls

Groundhog-Day defaults to conservative behavior:

- demo mode works without API keys
- dry-run mode is enabled by default
- browser actions require a domain safelist
- high-risk rule remedies require human approval stubs
- quarantined rules cannot auto-activate
- settings writes are blocked until a real approval-backed store exists
- secrets are read from environment variables and are never shown in the UI

## Browser Worker Guidance

Run the Playwright worker in a locked-down environment:

- allow only required outbound domains
- isolate browser profiles
- store screenshots and traces in a controlled bucket
- disable write actions unless approved
- rotate `WORKER_SHARED_SECRET`

## Rule Governance

Do not bypass replay validation for production rules. If emergency activation is necessary, use a human approval path and set a short expiry.
