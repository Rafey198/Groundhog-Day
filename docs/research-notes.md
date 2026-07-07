# Research Notes

Groundhog-Day is designed around a simple observation: browser agents often fail in persistent loops because their memories are either too weak, too free-form, or too eager to trust their own success claims.

## Design Hypotheses

1. Validator evidence should be mandatory before success.
2. Failures should become structured artifacts, not vague reflections.
3. Rules should be scoped and replay-tested before activation.
4. Memory should be separated by purpose:
   - episodic logs for replay
   - normalized failure patterns for retrieval
   - active rules for behavior changes
   - meta-tools for deterministic promotion
5. Auditors should wake only on failure or suspicious success, not on every step.

## Failure Taxonomy

The current strict taxonomy is:

- `selector_drift`
- `layout_change`
- `table_alias_mismatch`
- `auth_wall`
- `timeout`
- `grounding_error`
- `validation_mismatch`
- `looping_behavior`
- `premature_success_claim`
- `tool_error`
- `unknown`

## Seeded Demos

The demos intentionally model common production failures:

- Table headers change but data remains semantically equivalent.
- Button labels and selectors drift.
- Layout modals create repeated no-op click loops.

## Evaluation Harness

The benchmark compares:

- baseline worker only
- worker plus local recovery
- worker plus auditor without replay
- worker plus auditor plus replay-validated rules

Tracked metrics:

- task success rate
- repair success rate
- failure recurrence rate
- catastrophic false-success rate
- average steps
- average retries
- latency
- token cost
- rule precision
- replay pass rate
- rule promotion rate

The seeded benchmark data favors replay validation because it reduces recurrence and false success, even when latency and token cost rise slightly.
