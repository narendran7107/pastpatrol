# PestPatrol – Smart Home Pest Management System

> **Identify. Protect. Prevent.**

An AI-powered full-stack home pest management web application built for B.Sc Computer Science project demonstration.

## Project Details

| Field | Detail |
| --- | --- |
| **Student Name** | NARENDRAN T |
| **Register Number** | 2522K1747 |
| **Department** | II CS B |
| **Domain** | Home Management |
| **Project Name** | PestPatrol |
| **Tagline** | Identify. Protect. Prevent. |

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, React Router, Lucide React
- **Backend:** Node.js, Express.js, Helmet, CORS, Multer
- **Database, Auth & Storage:** Supabase (PostgreSQL + Row Level Security + Auth + private `pest-images` Storage bucket)
- **AI Vision API:** Google Gemini Vision API (`gemini-2.5-flash` via secure backend route)

## Core Features

1. **Landing Page** — Modern hero, navigation, core feature cards, workflow overview, safety commitment, and academic footer.
2. **User Authentication** — Register, login, logout, protected dashboard routes, Supabase Auth (with clearly labelled Demo Mode fallback).
3. **Main Dashboard** — Live statistics (total reports, active infestations, resolved infestations, upcoming tasks), recent reports, upcoming maintenance checklist with quick toggle, risk breakdown bar chart, and daily safety tip.
4. **AI Pest Identification** — Drag-and-drop image upload (JPG/PNG/WEBP, max 5 MB), preview, location tag, scanning animation, secure backend Gemini Vision integration, honest handling for unclear/non-pest images, risk assessment (Low/Medium/High), and auto-save to Supabase.
5. **Safe Treatment Recommendations** — Cleaning methods, label-safe options, prevention techniques, house inspection hotspots, child & pet safety precautions, when to call a professional, and explicit "never mix chemicals" notice.
6. **Preventive Maintenance Scheduler** — Full CRUD tasks with Daily/Weekly/Monthly frequencies, due dates, reminders, filters, **List View**, **Calendar View**, and all 7 default home maintenance tasks.
7. **Pest History** — Searchable & filterable report cards, status updates (`Active` / `Monitoring` / `Resolved`), full detail modal with printable view, and delete confirmation.
8. **Find Pest Control Professionals** — Clearly labelled **demonstration directory** (sample non-verified entries), category/search filtering, and enquiry/booking form + My Enquiries tracking.
9. **User Profile** — Personal & household info, children/pets toggles, report statistics, active mode status, and logout.

## Project Structure

```text
pestpatrol/
├── .env.example              # Environment variable template
├── package.json              # Root scripts to run client & server
├── scripts/dev.js            # Combined dev runner
├── supabase/
│   └── schema.sql            # Tables, triggers, RLS policies, Storage bucket & demo seed
├── server/                   # Express.js backend (API + Gemini Vision + Supabase)
│   └── src/
│       ├── index.js
│       ├── config/           # env.js, supabase.js
│       ├── middleware/       # auth.js, upload.js
│       ├── services/         # geminiService.js
│       ├── data/             # demoData.js
│       └── routes/           # identify.js, reports.js, tasks.js, professionals.js, profile.js
└── client/                   # React + Vite + Tailwind frontend
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/          # AuthContext.jsx, ToastContext.jsx
        ├── services/         # api.js, supabase.js, demoStore.js, dataService.js
        ├── components/       # Logo, Badges, UI, DemoBanner, SafeTreatmentPanel, AppLayout, ProtectedRoute
        └── pages/            # Landing, Login, Register, Dashboard, Scanner, Scheduler, History, Professionals, Profile
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm run install:all
```

*(On Windows PowerShell if script execution is restricted, use `npm.cmd install --prefix server` and `npm.cmd install --prefix client`.)*

### 2. Configure Environment Variables

Copy `.env.example` into:
- `server/.env` (backend secrets — **never** commit or expose `GEMINI_API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in frontend code)
- `client/.env` (public `VITE_*` variables only)

### 3. Setup Supabase Database (Optional — Live Cloud Mode)

1. Create a Supabase project.
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Copy your Project URL, `anon` key, and `service_role` key into the `.env` files.

### 4. Setup Gemini Vision API (Optional — Live AI Mode)

1. Get a key from Google AI Studio.
2. Set `GEMINI_API_KEY=your_key` in `server/.env` (default model: `gemini-2.5-flash`).

### 5. Demo Mode (Zero Configuration Required)

If Supabase or Gemini credentials are not provided, PestPatrol automatically activates a clearly labelled **Demo Mode**:
- Login with `demo@pestpatrol.local` / `Demo@1234` (or click **Continue with Demo Account**, or register a new local account).
- All CRUD operations (tasks, history, enquiries, profile) persist in browser `localStorage`.
- The AI Pest Scanner clearly states that `GEMINI_API_KEY` is not set and provides an explicit **Demo Scenario Preview** selector instead of inventing fake analyses of arbitrary uploaded images.

### 6. Run the Application

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

## Build as Android APK (Capacitor)

The full native Android project is ready in `client/android/` (Package ID: `com.narendran.pestpatrol`, custom dark-green PestPatrol shield-leaf icon, configured for offline Demo Mode out of the box).

### Option A — Fastest: GitHub Actions Cloud Build (~2 minutes)

1. Push this project to a GitHub repository.
2. Open the **Actions** tab → **Build PestPatrol Android APK** (auto-runs on push to `main`, or click **Run workflow**).
3. Download the **`PestPatrol-debug-apk`** artifact and install `PestPatrol-debug.apk` on your Android phone.

### Option B — Android Studio

1. Open `client/android/` in Android Studio.
2. Let Gradle sync finish.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### Option C — Local Script (Auto-Resumes Downloads)

On a faster Wi-Fi connection, run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk-local.ps1
```

This installs portable JDK 21 + Android SDK 35 into `%USERPROFILE%\.pestpatrol-android-tools` (outside OneDrive) and outputs `PestPatrol-debug.apk` in the project root.
