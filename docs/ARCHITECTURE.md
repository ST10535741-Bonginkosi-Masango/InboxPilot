# Architecture and processing lifecycle

## Processing lifecycle

1. A time-driven Apps Script trigger calls `runInboxPilot()`.
2. A script lock prevents overlapping runs.
3. Configuration is loaded from Script Properties and validated.
4. Gmail search retrieves a bounded set of matching threads and messages.
5. Previously completed messages and messages waiting for retry are skipped.
6. Gemini receives a bounded text excerpt and is instructed to treat the email as untrusted content.
7. The response is parsed and validated against allowed categories, priorities and field lengths.
8. Messages that need attention produce a notification email.
9. Processing state and a fingerprint are saved to reduce duplicate work.
10. Failures are recorded with exponential backoff and eventually parked.

## Important engineering note

The cursor property is reserved for future paging expansion. This baseline currently searches from the first page on each run and relies on per-message state to avoid repeated processing. It is intentionally bounded by `MAX_THREADS` and `MAX_MESSAGES`.

## State model

- `new`: not processed.
- `processing`: an execution began classification.
- `analyzed`: AI result cached; notification can be retried without another Gemini call.
- `retry`: failed and waiting for backoff.
- `parked`: maximum retries reached; retry after parking interval.
- `done`: completed or intentionally skipped.

## Delivery semantics

InboxPilot aims for duplicate reduction, not mathematically guaranteed exactly-once delivery. Gmail notification sending and Script Properties updates are not one atomic transaction. A failure between sending and recording completion can still result in a duplicate notification. The fingerprint check reduces but cannot eliminate that distributed-systems edge case.
