# Proposal: Plan defensive Gemini response parsing and classification validation

The current Gemini integration assumes the response contains a candidate with JSON text. Safety blocks, empty candidates, truncation, malformed JSON, or unexpected value types can currently become generic failures and repeated retries.

## Proposed implementation
- Separate transport-envelope parsing from classification-schema validation.
- Detect blocked/empty/truncated responses and emit safe, actionable error categories.
- Validate every field type, length and enum; reject invalid deadlines rather than forwarding arbitrary strings.
- Keep prompt-injection boundaries and ensure model output never triggers actions.
- Add fixtures for valid, malformed, empty, blocked and unexpected responses.

## Acceptance criteria
- No malformed model output is treated as a valid classification.
- Error messages are bounded and do not log raw email content or API credentials.
- All schema branches have deterministic unit tests.
- Existing valid responses retain compatible behaviour.

## Status
Planning proposal only. This branch records the scope and acceptance criteria; implementation and tests will be added in a follow-up change after the current blocking fixes are reviewed.
