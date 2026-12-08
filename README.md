# Sehat Sarathi — Government Telemedicine Platform (MVP)

**Sehat Sarathi** is a Government-run Telemedicine Platform enabling **free, secure, and accessible 1:1 healthcare consultations** between patients and verified doctors, with admin oversight, e-prescriptions, EHR records, Common Service Center (CSC) discovery, and multilingual support.

---

## Architecture & Portals

| Component | Path | Stack | Default URL |
|---|---|---|---|
| **Backend API & Signaling** | [backend/](file:///d:/Projects/telemedicine/backend) | Node.js ESM, Express 5, Mongoose, Socket.IO | `http://localhost:3001` |
| **Patient App** | [frontend/patient-app/](file:///d:/Projects/telemedicine/frontend/patient-app) | Next.js 14, React 18, Tailwind CSS, WebRTC | `http://localhost:3000` |
| **Doctor Panel v2** | [frontend/doctor-panel-v2/](file:///d:/Projects/telemedicine/frontend/doctor-panel-v2) | Next.js 14, React 18, Tailwind CSS, WebRTC | `http://localhost:3002` |
| **Admin Oversight Panel** | [frontend/admin-panel/](file:///d:/Projects/telemedicine/frontend/admin-panel) | Node.js static server + Tailwind UI | `http://localhost:3003` |

> Note: `frontend/doctor-panel/` is an older deprecated prototype kept for reference; use `frontend/doctor-panel-v2/`.

---

## Prerequisites

- **Node.js** `v18+` (tested on `v22.14.0`) and **npm**
- **MongoDB** (local MongoDB instance or MongoDB Atlas connection string)
- **Git**
- Two browser windows (e.g., normal + Incognito, or two different browsers) with camera/microphone access if testing 1:1 WebRTC video calls on a single computer.

---

## Step-by-Step Setup (From Clone to Running)

### 1. Clone the Repository
```bash
git clone https://github.com/princekumardevs/telemedicine.git
cd telemedicine
```

### 2. Configure & Start the Backend (`:3001`)
```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:
- On **PowerShell**: `Copy-Item .env.example .env`
- On **bash/macOS/Linux**: `cp .env.example .env`

Edit `backend/.env` and set your MongoDB URI and JWT secret:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/telemedicine
JWT_SECRET=replace-with-a-long-random-secret

# Optional Twilio SMS credentials (leave blank in development; OTPs print in the backend terminal)
TWILIO_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM=
```

Seed the initial Admin account (default phone `+919999999999`; customizable via `ADMIN_PHONE`, `ADMIN_NAME`, `ADMIN_STAFF_ID`):
```bash
npm run seed:admin
```

Start the backend server (Express API + Socket.IO signaling on port `3001`):
```bash
npm run dev
```
Verify the backend is running by opening `http://localhost:3001/` — you should see `Telemedicine API Running!`.

### 3. Install & Start the Patient App (`:3000`)
Open a second terminal:
```bash
cd frontend/patient-app
npm install
npm run dev
```
*(Defaults to `NEXT_PUBLIC_API_URL=http://localhost:3001/api` and `NEXT_PUBLIC_SOCKET_URL=http://localhost:3001`. Optionally create `.env.local` to override or add `NEXT_PUBLIC_TURN_URL`, `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_CREDENTIAL`.)*

### 4. Install & Start the Doctor Panel v2 (`:3002`)
Open a third terminal:
```bash
cd frontend/doctor-panel-v2
npm install
npx next dev -p 3002
```
*(Optionally copy `.env.example` to `.env.local` if pointing to a non-default backend URL or TURN server.)*

### 5. Start the Admin Panel (`:3003`)
Open a fourth terminal (no `npm install` required):
```bash
cd frontend/admin-panel
npm start
```
*(Defaults to `PORT=3003` and `API_URL=http://localhost:3001/api`; override via shell environment variables if needed.)*

---

## End-to-End Manual Testing Guide

> **Dev OTP Note:** When Twilio credentials are left blank in `backend/.env`, every OTP is logged directly in the **backend terminal** as `[DEV SMS] To: +91... | Your OTP ... is: XXXXXX`.
> **Phone Number Rule:** Use **three separate 10-digit phone numbers** for Admin (`9999999999`), Doctor, and Patient, since each phone number is tied to a single role.

### Test 1: Admin Login & Initial Dashboard (`http://localhost:3003`)
1. Open `http://localhost:3003`.
2. Enter the seeded Admin mobile number `9999999999` and click **Send Admin OTP**.
3. Copy the 6-digit OTP from the backend terminal, enter it, and click **Verify & Enter Dashboard**.
4. Confirm KPI cards (**Doctors**, **Patients**, **Appointments & Calls**, **System Health**) load without errors.

### Test 2: Doctor Registration & Admin Verification (`:3002` -> `:3003`)
1. Open `http://localhost:3002/register`.
2. Fill in a new 10-digit phone (e.g. `9111111111`), name, speciality (e.g. `General Medicine`), license number, experience, at least one qualification, and accept the checkboxes.
3. Click **Create Doctor Account** and confirm registration succeeds (`Awaiting admin verification`).
4. Try logging in at `http://localhost:3002/login` before verification — verify it blocks with `Doctor not verified by admin.`.
5. Go back to Admin Panel (`http://localhost:3003`) -> click **Refresh** -> under **Doctors Verification**, click **Verify Doctor** next to the new doctor.

### Test 3: Doctor Login, Profile & Availability (`http://localhost:3002`)
1. On `http://localhost:3002/login`, enter the verified doctor's phone (`9111111111`), send OTP, copy OTP from the backend terminal, and verify.
2. Confirm redirect to `/dashboard`, check the header **Bell** notification icon (`Account Verified`), and test the **Globe** language switcher (`EN`, `हिंदी`, `বাংলা`, `தமிழ்`, `తెలుగు`, `मराठी`).
3. Go to **Availability** (`/availability`), set Live Consultation Status to **online**, toggle weekly hours, and click **Save Changes**.
4. Go to **Profile** (`/profile`), update bio/location/languages, and click **Save Profile**.

### Test 4: Patient Login, Profile & Symptom Checker (`http://localhost:3000`)
1. Open `http://localhost:3000/login` in a separate browser or Incognito window.
2. Enter a new 10-digit patient phone (e.g. `9222222222`), click **Send OTP**, copy OTP from the backend terminal, and click **Verify OTP**.
3. Complete `/profile` (name, gender, DOB, blood group, allergies, emergency contact) and save -> lands on `/dashboard`.
4. Click **Check Symptoms** (`/symptoms`), choose symptoms matching `General Medicine` (e.g., **Fever**, **Cough**), duration & severity, and submit -> verify `/suggested-doctors` lists your verified online doctor.
5. Also verify **Find Doctors** (`/search`) filters by name, speciality, and availability.

### Test 5: Scheduled Appointment, Reschedule & Cancel (`:3000` <-> `:3002`)
1. From `/suggested-doctors` or `/search`, click **Book Now** on your doctor (`/appointment/[doctorId]`).
2. Select **Schedule Appointment**, pick a date and time slot, enter a consultation reason, and confirm -> redirects to `/dashboard` with a confirmation banner.
3. On Patient `/dashboard`, click **Reschedule**, pick a new date/time, and click **Save**; verify the new time updates and notifications appear in both Patient and Doctor header bells.
4. *(Optional)* Test **Cancel** on an extra appointment and verify its status updates on Doctor `/appointments` (`:3002/appointments`).

### Test 6: Instant Queue & 1:1 WebRTC Video Consultation (`:3000` <-> `:3002`)
1. On Patient `/appointment/[doctorId]`, select **Instant Consultation (Join Queue)**, enter a reason, and join -> lands on `/queue` waiting room.
2. On Doctor `/queue` (`:3002/queue`), confirm the patient appears automatically in the queue list and click **Admit** (or **Admit Next Patient**).
3. Verify the Patient's `/queue` page automatically navigates to `/consult/[appointmentId]` while the Doctor opens `/consult/[appointmentId]`.
4. Accept the **Consent** prompt on both sides (**I Consent & Join Call** / **Join Video Room**).
5. Verify:
   - Live 1:1 remote and local video/audio streams connect.
   - Camera mute, microphone mute, and doctor **Share Screen** buttons work.
   - **Chat** messages sent from either side appear immediately on the other side.

### Test 7: Clinical Notes, PDF E-Prescriptions & Medical Records
1. In the Doctor consultation room (`/consult/[appointmentId]`):
   - Open the **Notes** tab, write a clinical note, and click **Save Note**.
   - Open the **Rx** tab, enter a diagnosis + medication(s), and click **Issue E-Prescription**.
   - Also check standalone `/notes` (`:3002/notes`) and `/prescriptions` (`:3002/prescriptions`), and click **Download** on a prescription to verify `.pdf` download.
2. End the call (**End Call** on either side).
3. On Patient **Medical Records** (`/records`):
   - **Medical Records** tab: upload a `.pdf` or image (<= 5MB), click **View** and **Download** (and verify uploaded records also show up in the Doctor's in-call **Patient** tab).
   - **Prescriptions** tab: click **View Details** and **Download** to verify the `.pdf` e-prescription matches what the doctor issued.
   - **Consultation History** tab: confirm completed consultations appear.

### Test 8: Geolocation CSC Finder & Admin Oversight (`:3000` & `:3003`)
1. Open Patient **Find CSC** (`/csc-finder`), allow browser location (if prompted) to sort centers by real distance, search by city/PIN code (e.g., `110001`, `Jaipur`, `Pune`, `Chennai`), and test **Directions** / **Call**.
2. Switch languages via the header dropdown on Patient App (`/dashboard`, `/login`) and Doctor Panel v2 (`/dashboard`, header) and reload to verify persistence.
3. Refresh Admin Panel (`http://localhost:3003`) and inspect updated KPIs plus **Patients** and **Appointments** tabs.

---

## Automated Verification Commands

```bash
# Backend unit & route auth-guard tests
cd backend && npm test

# Frontend TypeScript & production build checks
cd frontend/patient-app && npx tsc --noEmit && npm run build
cd frontend/doctor-panel-v2 && npx tsc --noEmit && npm run build
```

---

## Compliance & Post-MVP Roadmap

- Zero patient fees; designed for deployment in government-approved data centers with TLS/DTLS-SRTP encryption, RBAC, and pre-consultation consent prompts.
- **Post-MVP Roadmap**: TURN server provisioning for strict NAT traversal, ESLint setup & full-page translations across secondary routes (gradually expanding to all 22 official Indian languages), scheduled cron SMS reminders, labs & pharmacy integration, audit logs, call recording/transcription, and AI-assisted triage.
