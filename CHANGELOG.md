# Changelog

All notable project changes are documented here.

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
