# Changelog

All notable project changes are documented here.

## [1.3.2] - Minimise personal data sent to Gemini

- Redact detected email addresses, phone numbers and long numeric identifiers before AI analysis.
- Keep redaction enabled by default with an explicit configuration override.
- Add regression tests for common South African phone numbers, email addresses and false-positive dates.
- Document that pattern redaction is not guaranteed anonymisation.


## [1.3.1] - Gemini response hardening

- Validate the Gemini response envelope, candidate state and classification schema.
- Fail safely on blocked, empty, malformed and truncated model responses.
- Stop echoing raw Gemini error response bodies into Apps Script logs.
- Expand deterministic unit coverage for response parsing and schema validation.


## [1.3.0] - Gemini model refresh

- Replaced the retired Gemini 2.0 Flash default with the stable Gemini 3.8 Flash model.
- Updated configuration documentation and added a regression test for the default model.
- Existing Script Property overrides remain supported; verify any custom model ID before deployment.

## [1.2.2] - Retry discovery and completion retention

- Hold the Gmail search cursor when a message is deferred for retry.
- Hold the cursor after a processing failure, including when failure-state persistence fails.
- Retain completed-message markers so older messages that still match a custom Gmail query are not replayed.
- Continue pruning expired notification fingerprints independently of completion markers.
- Add regression tests for retry-page retention and completion-marker pruning.

## [1.2.1] - Reliability and processing improvements

- Corrected Gmail batch cursor handling so complete pages advance and partial threads are revisited.
- Made preview mode read-only with respect to Script Properties and notifications.
- Counted Gemini attempts before requests so failed calls count against the per-run cap.
- Added bounded message collection and safer handling of malformed saved state.
- Added cleanup for old completed-message records as well as expired notification fingerprints.
- Expanded unit coverage for cursor calculation and pagination decisions.
- Preserved the existing safety boundary: InboxPilot does not modify source emails.

## [1.2.0] - Initial portfolio release

- Added Gmail message retrieval and Gemini classification.
- Added notification emails, processing state, retry backoff, and scheduled triggers.
- Added configuration and deployment documentation.
