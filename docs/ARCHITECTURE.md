# Architecture and processing lifecycle

## Processing lifecycle

1. A time-driven Apps Script trigger calls `runInboxPilot()`.
2. A script lock prevents overlapping runs.
3. Configuration is loaded from Script Properties and validated.
4. Gmail search retrieves a bounded page of matching threads, starting at the saved search offset.
5. Messages already marked done or waiting for retry are skipped; waiting messages are counted as deferred work.
6. Candidate collection is capped by the lower of `MAX_MESSAGES` and `MAX_GEMINI_CALLS`.
7. If a thread is only partly examined because the candidate cap is reached, the saved offset remains at that thread so the next run can continue it.
8. Gemini receives a bounded text excerpt and is instructed to treat email content as untrusted.
9. The response is parsed and validated against allowed categories, priorities and field lengths.
10. Messages needing attention produce a notification email.
11. Processing state and a notification fingerprint are saved to reduce duplicate work.
12. Failures are recorded with exponential backoff and eventually parked for the configured interval.

## Pagination and retry behaviour

The saved cursor is a Gmail search-result offset, not a durable message-history token. It advances after fully scanned pages and resets after a short final page or an empty search. A partially scanned thread is revisited from that thread on the next run.

The cursor also stays on the current page when a message is waiting for its retry time or when processing fails. This keeps unfinished work discoverable instead of advancing past it. It can temporarily delay later pages while a retry is pending; this is an intentional reliability trade-off.

Gmail search results can shift as new messages arrive or existing messages stop matching the query. Offset pagination is therefore best-effort over a changing result set. It is not a guarantee that every message will be processed exactly once. A more durable history-based design would require a different Gmail API integration.

## State model

- `new`: no saved processing state.
- `processing`: an execution began classification.
- `analyzed`: AI result cached; notification can be retried without another Gemini call.
- `retry`: failed and waiting for backoff.
- `parked`: maximum retries reached; eligible for retry after the parking interval.
- `done`: completed or intentionally skipped.

Completed-message markers are retained so older messages that still match a custom Gmail query are not reclassified or notified again. Expired notification fingerprints are pruned after 30 days. Completion markers therefore consume Script Properties storage over time; monitor Apps Script storage limits before using InboxPilot on a large or long-lived mailbox.

## Delivery semantics

InboxPilot aims for duplicate reduction, not mathematically guaranteed exactly-once delivery. Gmail notification sending and Script Properties updates are not one atomic transaction. A failure between sending and recording completion can still result in a duplicate notification. The fingerprint check reduces but cannot eliminate that distributed-systems edge case.
