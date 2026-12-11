# Deployment

## Option A: Apps Script editor

1. Visit https://script.google.com and create a standalone project named `InboxPilot`.
2. Create the `.gs` files matching the names in `src/`.
3. Copy each source file into its matching Apps Script file.
4. In Project Settings, enable **Show "appsscript.json" manifest file** and replace the manifest with the repository's `appsscript.json`.
5. Add Script Properties from `CONFIGURATION.md`.
6. Save the project.
7. Run `setupInboxPilot()` and authorize the requested scopes.
8. Run `runInboxPilotUnitTests()`.
9. Run `previewInboxPilot()` and inspect Logs.
10. When ready, run `runInboxPilot()` once manually.
11. Run `installInboxPilotTrigger()` to schedule automatic processing.

## Option B: clasp

Install Node.js, then:

```powershell
npm install -g @google/clasp
clasp login
```

Create a new Apps Script project in the browser, copy its script ID, then in `C:\InboxPilot`:

```powershell
Copy-Item .clasp.example.json .clasp.json
notepad .clasp.json
```

Replace `YOUR_APPS_SCRIPT_ID` with the actual script ID. The manifest is at the repository root; set `rootDir` to `src` only if you also place the manifest inside that root. For this repository layout, the simplest reliable setup is to move/copy `appsscript.json` into `src` and set `rootDir` to `src`.

Then run:

```powershell
clasp push
clasp open
```

Review the files in the Apps Script editor before authorizing or running.

## Updating

After local edits:

```powershell
clasp push
```

To retrieve remote edits:

```powershell
clasp pull
```

Do not run `clasp push` until you have confirmed the target script ID and reviewed the local changes.
