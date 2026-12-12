# Changelog

All notable project changes are documented here.

## [1.3.1] - Gemini response hardening

- Validate the Gemini response envelope, candidate state and classification schema.
- Fail safely on blocked, empty, malformed and truncated model responses.
- Stop echoing raw Gemini error response bodies into Apps Script logs.
- Expand deterministic unit coverage for response parsing and schema validation.

## [1.3.0] - Gemini model refresh

- Replaced the retired Gemini 2.0 Flash default with the stable Gemini 3.8 Flash model.
- Updated configuration documentation and added a regression test for the default model.
- Existing Script Property overrides remain supported; verify any custom model ID before deployment.
