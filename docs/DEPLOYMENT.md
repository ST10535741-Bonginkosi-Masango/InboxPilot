# Deployment

## Option A: Apps Script editor

1. Visit https://script.google.com and create a standalone project named `InboxPilot`.
2. Create the `.gs` files matching the names in `src/`.
3. Copy each source file into its matching Apps Script file.
4. In Project Settings, enable **Show "appsscript.json" manifest file** and use the manifest from `src/appsscript.json` (the root-level `appsscript.json` is retained as a reference copy).
5. Add Script Properties from `CONFIGURATION.md`.
6. Save the project.
7. Run `setupInboxPilot()` and authorize the requested scopes.
8. Run `runInboxPilotUnitTests()`.
9. Run `previewInboxPilot()` and inspect Logs.
10. When ready, run `runInboxPilot()` once manually.
11. Run `installInboxPilotTrigger()` to schedule automatic processing.

## Option B: clasp

The repository's Apps Script source and manifest are both inside `src/`. The checked-in `.clasp.example.json` therefore sets `rootDir` to `src`.

Install Node.js, then:

```powershell
npm install -g @google/clasp
clasp login
```

Create a new Apps Script project in the browser and copy its script ID. From the repository root:

```powershell
Copy-Item .clasp.example.json .clasp.json
notepad .clasp.json
```

Replace `YOUR_APPS_SCRIPT_ID` with the actual script ID. Do not change `rootDir`; it must remain `src` so clasp uploads the Apps Script source files and the manifest together.

Before pushing, confirm the target project:

```powershell
clasp status
Get-Content .clasp.json
Get-ChildItem .\src
```

Then run:

```powershell
clasp push
clasp open
```

Review the files in the Apps Script editor before authorizing or running.

## Updating

After local edits:

```powershell
clasp status
clasp push
```

To retrieve remote edits:

```powershell
clasp pull
```

Never run `clasp push` until you have confirmed the script ID and reviewed the local changes. Keep `.clasp.json` private; it is ignored by Git.
