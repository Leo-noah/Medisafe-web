# MediSafe — Installation and Usage

MediSafe is a medicine information and personal medicine schedule website in English and Myanmar.

It includes a static frontend and two Python backends:

| Component | Purpose | Local port |
|---|---|---|
| Frontend | Website, catalogue, audio and medicine calendar | 5500 |
| Scanner backend | Medicine packaging OCR | 8002 |
| Reminder/account backend | Account synchronization and push reminders | 8001 |

## Requirements

- Git
- Python and pip
- A modern browser
- An internet connection for dependency installation, Google sign-in and push reminders
- The ingredient/strength model checkpoint for photo scanning

The commands below use Windows PowerShell.

## 1. Download the Project

```powershell
git clone https://github.com/Leo-noah/Medisafe-web.git
cd Medisafe-web
```

## 2. Run the Website

From the repository root:

```powershell
python -m http.server 5500 --bind 127.0.0.1
```

Open [Find Medicine](http://127.0.0.1:5500/frontend/find-medicine.html).

Keep this terminal running.

Medicine browsing, available audio and guest medicine records can be used without starting the Python backends. Photo scanning, account synchronization and push reminders require their corresponding backend.

Use the same website address each time. `localhost`, `127.0.0.1` and the public website have separate browser storage.

## 3. Set Up Photo Scanning

Open another PowerShell terminal at the repository root:

```powershell
cd medisafe-backend

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements-hybrid.txt
```

The required model checkpoint is:

```text
medisafe-backend/models/ingredient_strength_best.pt
```

Its detection classes must be:

```text
0: ingredient
1: strength
```

Model weights are not included in this repository. Obtain the project-specific ingredient/strength checkpoint separately. A generic YOLO checkpoint cannot replace it. A model download link or reproducible training instructions still need to be supplied by the project maintainer for independent scanner setup.

Check `frontend/medicine-scanner.js`:

```javascript
const API_BASE = "http://127.0.0.1:8002";
```

Start the scanner:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8002 --workers 1
```

Wait for startup to finish. EasyOCR may download its own recognition weights during the first startup; these are separate from the ingredient/strength checkpoint.

Check:

- [Scanner health](http://127.0.0.1:8002/health)
- [Hybrid scanner health](http://127.0.0.1:8002/hybrid-health)

The hybrid health response should report that the model file exists.

## 4. Set Up Account Synchronization and Reminders

Open another terminal at the repository root:

```powershell
cd reminder-backend

python -m venv .venv

.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

For a fresh installation without an existing `.env`, generate VAPID keys:

```powershell
.\.venv\Scripts\python.exe generate_keys.py
```

This creates `reminder-backend/.env`.

Edit that file and configure:

```dotenv
VAPID_PRIVATE_KEY=KEEP_THE_GENERATED_VALUE
VAPID_PUBLIC_KEY=KEEP_THE_GENERATED_VALUE
VAPID_SUBJECT=mailto:YOUR_REAL_EMAIL
FRONTEND_ORIGIN=http://127.0.0.1:5500
DATABASE_PATH=push.db
FIREBASE_PROJECT_ID=medisafe-58366
```

Keep the actual generated key values. Do not copy the placeholder values above.

If `.env` already exists, retain its matching VAPID keys. Do not regenerate them for an existing installation.

Start the backend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8001 --workers 1
```

Check [Reminder/account backend health](http://127.0.0.1:8001/health).

### Configure the Frontend Backend URL

For local use, change `const API` in both files:

```text
frontend/medicine-account-sync.js
frontend/medicine-push.js
```

Set both to:

```javascript
const API = "http://127.0.0.1:8001";
```

Refresh the browser after editing.

## 5. Google Sign-In Configuration

Google sign-in requires a configured Firebase Authentication project.

For an independent installation:

1. Create a Firebase project and register a web app.
2. Enable Google as an Authentication sign-in provider.
3. Add the frontend hostname to Authentication's authorized domains.
4. Replace the Firebase web configuration in `frontend/login.js`, `frontend/top-navigation.js` and `frontend/medicine-account-sync.js`.
5. Set `FIREBASE_PROJECT_ID` in the backend `.env` to the same project ID.
6. Restart the reminder/account backend.

The repository's existing Firebase configuration belongs to the original project. An independent installation should use its own Firebase project.

## How to Use MediSafe

### Find Medicine

1. Open Find Medicine.
2. Search using an English or Myanmar medicine name.
3. Select a medicine to read its information.
4. Use the available audio controls to listen.

### Scan Packaging

1. Start the scanner backend.
2. Choose a clear photo of the medicine packaging.
3. Start scanning.
4. Compare the detected ingredient names and strengths with the original packaging.

Scan results can be incorrect and require checking.

### Organize Medicines

1. Open My Medicine.
2. Enter the medicine name and amount from existing instructions.
3. Add scheduled times, dates and optional notes.
4. Save the medicine.
5. Review the calendar.
6. Mark doses as taken after taking them.

Guest records remain in the current browser.

With Google sign-in and successful account synchronization, account records can update across connected devices using the same account. Existing guest records are imported only when the user chooses the import action.

### Receive Reminders

1. Start the reminder/account backend.
2. Allow notifications when the browser requests permission.
3. Save a medicine schedule.
4. Check that the reminder update succeeds.

Notification delivery depends on browser permission, operating system settings, internet connectivity and backend availability.

### Learn About Medicine Safety

Open Safety Guide to search bilingual questions, read explanations and listen to available audio.

## Using the Public Website

Deploying the frontend alone does not deploy either Python backend.

For public use:

- Host both backends at reachable HTTPS addresses.
- Set `API_BASE` in `medicine-scanner.js` to the public scanner URL.
- Set `API` in both account-sync and push scripts to the public reminder/account URL.
- Allow the public frontend origin in each backend's CORS configuration.
- Set `FRONTEND_ORIGIN` in the reminder backend `.env` to the public frontend origin.
- Add the frontend hostname to Firebase Authentication's authorized domains.
- Keep the reminder backend running with persistent database storage.
- Install the required scanner checkpoint on the scanner host.

A `127.0.0.1` URL refers to the visitor's own computer and cannot connect public visitors to the developer's backend.

For a temporary development demo, install and authenticate ngrok, then expose the reminder/account backend:

```powershell
ngrok http 8001
```

Use the displayed HTTPS address in both frontend `API` settings. Keep ngrok and the backend running. This tunnel exposes only port 8001; the scanner needs its own public endpoint.

## Troubleshooting

| Problem | Check |
|---|---|
| Scanner cannot connect | Scanner is running and `API_BASE` is correct |
| Hybrid model is unavailable | Checkpoint exists at the configured path and has the required classes |
| Account synchronization fails | Backend URL, Firebase configuration, CORS and internet connection |
| Reminders do not arrive | Notification permission, reminder status and backend availability |
| Old interface remains after an update | Refresh with Ctrl + Shift + R |
| Page repeatedly refreshes during reminders | Use the Python static server above, or exclude backend database files from Live Server watching |

## Privacy and Limitations

Do not upload `.env`, private keys or databases containing personal records to GitHub.

MediSafe provides educational information and records existing medicine instructions. It does not diagnose conditions or prescribe doses. Medicine information, translations and audio have not been professionally clinically reviewed.
