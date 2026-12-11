# Changelog

## 1.2.0 — Portfolio baseline

- Split the Apps Script implementation into focused modules.
- Added bounded incremental Gmail processing.
- Added structured Gemini classification and output validation.
- Added retry/backoff and a parked-message state.
- Added cached AI results to avoid repeating Gemini calls after notification failures.
- Added notification fingerprinting to reduce duplicate alerts.
- Added a preview mode that does not send notifications or advance processing state.
- Added configuration validation, setup helpers, unit tests and deployment/security documentation.

> This release is a prepared implementation baseline. Live Gmail/Gemini integration and quota behaviour must be verified in a real test account.
