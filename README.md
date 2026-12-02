# MediSafe

A bilingual medicine information and personal medicine schedule website in English and Myanmar.

Core features are available without an account. Google sign-in adds account-based medicine storage and synchronization between connected devices.

## Features

### Find Medicine

- Search medicine names in English or Myanmar.
- Browse the medicine catalogue by name and category.
- Read general medicine information.
- Listen to available English and Myanmar audio.
- Upload a medicine packaging photo to the configured scanner backend.
- Review detected ingredient names and strengths against the actual label.
- Open related catalogue information when a matching entry is available.

Photo scan results can be incorrect. They are not verified medicine identification and must be checked against the actual packaging.

### My Medicine

- Record medicine names, prescribed amounts, scheduled times, dates and personal notes.
- View medicine schedules in a calendar.
- Group medicines with matching scheduled times.
- Mark individual medicines or a whole group as taken.
- Edit and delete recorded medicines.

Guest records are stored in the current browser.

When signed in and account sync succeeds, medicine lists, personal notes and taken records are stored on the account server. Connected devices using the same Google account receive updates.

Existing guest records remain separate unless the user chooses to import them into the account.

### Google Account

- Google sign-in through Firebase Authentication.
- Account name and profile photo in the header.
- Profile menu and logout confirmation.
- Account-specific medicine records.
- Cross-device synchronization while connected.

### Push Reminders

- Up to three reminder rounds: at the scheduled time, one minute later and two minutes later.
- Notifications include remaining medicine names and recorded amounts.
- Long groups show a short preview and a remaining count.
- A successfully synced taken record excludes that dose from remaining reminders.

Personal notes are not included in reminder notification payloads. They are included in account storage when account sync succeeds.

### Medicine Safety Guide

- 50 questions and answers in English and Myanmar.
- Topics covering medicine labels, strengths and doses, expiry dates and storage.
- Question search and related questions.
- Expandable answers and scrollable additional questions.
- English and Myanmar audio where generated files are available.

### Other Pages

- Medicine news.
- Online pharmacy links.
- About MediSafe, usage help and privacy information.

## Project Structure

```text
frontend/
    HTML, CSS and JavaScript
    audio/
    data/
    images/

reminder-backend/
    main.py
    account_sync.py
    requirements.txt
    .env.example

medisafe-backend/
    app.py
    hybrid_api.py
    hybrid.py
    chemistry.py
    catalog.py
    small_text.py
    requirements.txt
    requirements-hybrid.txt
    data/
    models/

tests/
    Existing automated checks
```

## Run the Frontend

Serve `frontend/` with a static web server such as VS Code Live Server.

For Vercel:

- Root directory: `frontend`
- Framework preset: Other
- Build command: leave empty
- Output directory: `.`

Add the frontend hostname to Firebase Authentication's authorized domains.

Localhost, `127.0.0.1` and the deployed website have separate browser storage and login sessions.

Deploying the frontend does not deploy either Python backend.

## Run the Reminder and Account Backend

From `reminder-backend/`, create a virtual environment and install dependencies:

```powershell
python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Copy `.env.example` to `.env` if a local configuration does not already exist.

Configure:

- Matching VAPID public and private keys.
- The required VAPID subject.
- `FRONTEND_ORIGIN` with the frontend origin.
- `FIREBASE_PROJECT_ID=medisafe-58366` for this Firebase project.

The CORS allowlist in `main.py` must include every frontend origin used to access this backend.

Run one backend worker:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001 --workers 1
```

For development, expose port `8001` through an HTTPS tunnel:

```powershell
ngrok http 8001
```

Set the public backend URL in both files:

```text
frontend/medicine-account-sync.js → const API
frontend/medicine-push.js         → const API
```

Both must point to the same reminder/account backend.

Account records, device subscriptions and reminder schedules use the backend's SQLite database. Use persistent storage for a hosted deployment and keep database backups private.

## Run the Medicine Scanner Backend

From `medisafe-backend/`:

```powershell
python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements-hybrid.txt
```

Install the required model weights separately in the configured model location. Model files are excluded from this repository by `.gitignore`.

Start the scanner:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8002
```

Configure the scanner URL in:

```text
frontend/medicine-scanner.js → const API_BASE
```

The current localhost URL works only when the scanner runs on the visitor's own computer. Public access requires a reachable HTTPS scanner endpoint and a matching CORS configuration.

## Storage and Privacy

### Guest Use

Medicine records are stored in the current browser for the current website origin. Clearing site data can remove these records.

### Signed-In Use

When account sync succeeds, medicine lists, personal notes and taken records are saved under the authenticated account on the backend.

A browser cache supports displaying account records. Account edits require a successful server save; cached records do not guarantee that new changes have been saved.

Guest records are not automatically uploaded.

### Reminder Service

The reminder backend stores device subscriptions, schedules, medicine names, recorded amounts and taken status.

Account storage and reminder notification payloads are different: account storage includes personal notes, while reminder payloads exclude them.

Logging out does not delete server account records. Do not treat logout as confirmation that existing reminder subscriptions have been cancelled.

### Photo Scanning

Pressing Scan sends the selected medicine image to the configured scanner backend for processing.

### Secrets

Firebase web configuration is public client configuration.

Never commit:

- `.env` files or configuration backups containing secrets.
- Private VAPID keys.
- Service account credentials.
- Local databases containing user records.
- Private database backups.

## Current Limits

- Account synchronization requires a reachable backend and an internet connection.
- Check the sync status before assuming changes have been saved.
- Push delivery depends on browser permission, operating system settings and connectivity.
- A notification already delivered or in transit may still appear after a dose is marked taken.
- A backend running on a laptop stops scheduling notifications when that laptop is shut down.
- A development tunnel must remain running while it is being used.
- Scanner accuracy depends on image quality, packaging and model performance.
- Catalogue matching may not find every detected ingredient or product.

Medicine information, translations and audio are educational drafts, not professionally reviewed clinical guidance.

Recorded amounts come from the user's existing instructions. MediSafe does not prescribe doses or recommend changing treatment.

## Existing Automated Checks

Run these commands separately from the repository root:

```powershell
node tests/test_login.cjs
node tests/test_header_account.cjs
node tests/test_grouped_list.cjs
node tests/test_reminder_frontend.cjs

.\reminder-backend\.venv\Scripts\python.exe -m unittest discover -s tests -p test_reminders.py
```

These existing tests may require updates for the current account-sync implementation.

Mocked authentication and push tests do not verify real Google login, cross-device synchronization or notification delivery. Backend tests use synthetic keys and a temporary database rather than live subscriptions or schedules.

Before a public release, manually verify:

- Guest medicine storage.
- Google sign-in and logout.
- Synchronization between two devices using the same account.
- Separation between different accounts and guest records.
- Individual and group taken controls.
- Reminder delivery and cancellation of remaining rounds.
- Photo scanning through the public scanner endpoint.
- English and Myanmar text and audio.

## Project gallery

[View 15 project images and captions](docs/project-gallery/README.md)
