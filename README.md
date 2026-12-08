<div align="center">

# 🩺 Sehat Sarathi — Government Telemedicine Platform (MVP)

**Free, Secure, Multilingual 1:1 Healthcare Consultations for Everyone**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B%20(ESM)-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express 5](https://img.shields.io/badge/Express-5.1-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![WebRTC](https://img.shields.io/badge/WebRTC-1%3A1%20Video%20%26%20Audio-333333?logo=webrtc&logoColor=white)](https://webrtc.org/)

</div>

---

**Sehat Sarathi** is an end-to-end **Government Telemedicine Platform (MVP)** designed to deliver free, accessible primary and specialist healthcare across India. It connects patients, verified doctors, and platform administrators through a unified Express/Socket.IO backend and three dedicated portals.

### 🎯 Core Goals
- **Zero Financial Barriers:** Completely free consultations with zero payment walls.
- **Live 1:1 Video Consultations:** Peer-to-peer WebRTC audio/video calls with Socket.IO signaling, screen sharing, and pre-call consent.
- **Digital Health Records (EHR):** In-call clinical notes, downloadable **PDF e-prescriptions**, and patient-uploaded lab reports/imaging.
- **Guided Triage & Virtual Waiting Room:** Rule-based symptom-to-speciality recommendations, scheduled bookings, and live doctor consultation queues.
- **Last-Mile Rural Access (CSC):** Geolocation-enabled Common Service Center (CSC) finder with Haversine distance sorting.
- **Inclusive Multilingual UI:** Real-time language switching across **English, हिंदी, বাংলা, தமிழ், తెలుగు, and मराठी**.
- **Governance & Security:** Role-based access control (`PATIENT`, `DOCTOR`, `ADMIN`), OTP rate limiting, authenticated Socket.IO rooms, doctor license verification, and account suspension controls.

---

## 📑 Table of Contents

1. [System Architecture](#-system-architecture)
2. [Tech Stack](#-tech-stack)
3. [Repository Structure](#-repository-structure)
4. [Features by Portal](#-features-by-portal)
5. [Database Schema Overview](#-database-schema-overview)
6. [REST API & Socket.IO Reference](#-rest-api--socketio-reference)
7. [Environment Variables](#-environment-variables)
8. [Step-by-Step Local Setup](#-step-by-step-local-setup)
9. [End-to-End Manual Testing Guide](#-end-to-end-manual-testing-guide)
10. [Automated Verification (Tests, Lint & Builds)](#-automated-verification)
11. [Security, Compliance & Roadmap](#-security-compliance--roadmap)

---

## 🏗 System Architecture

```mermaid
flowchart TB
    subgraph Clients["Frontend Portals"]
        PA["Patient App<br/>Next.js 14 · :3000"]
        DP["Doctor Panel v2<br/>Next.js 14 · :3002"]
        AP["Admin Oversight Panel<br/>Node Static Server · :3003"]
    end

    subgraph Backend["Backend Server (:3001)"]
        API["Express 5 REST API<br/>JWT + Role Auth + Rate Limiter"]
        SIO["Socket.IO Signaling & Events<br/>JWT Handshake Auth"]
    end

    subgraph Infra["Data, SMS & Media"]
        DB[("MongoDB<br/>Mongoose 8 Models")]
        SMS["Twilio SMS<br/>(Dev Console Fallback)"]
        RTC["WebRTC Peer-to-Peer<br/>STUN + Optional TURN"]
    end

    PA <-->|REST + Bearer JWT| API
    DP <-->|REST + Bearer JWT| API
    AP <-->|REST + Bearer JWT| API

    PA <-->|Socket.IO Rooms & Queues| SIO
    DP <-->|Socket.IO Rooms & Queues| SIO
    PA <-->|Encrypted DTLS-SRTP| RTC
    DP <-->|Encrypted DTLS-SRTP| RTC

    API <--> DB
    SIO <--> DB
    API -->|OTP & Alerts| SMS
```

| Service | Directory | Stack | Default URL |
|---|---|---|---|
| **Backend API & Signaling** | [`backend/`](./backend) | Node.js ESM, Express 5, Mongoose 8, Socket.IO 4.8 | `http://localhost:3001` |
| **Patient App** | [`frontend/patient-app/`](./frontend/patient-app) | Next.js 14, React 18, TypeScript, Tailwind CSS v4, Radix UI | `http://localhost:3000` |
| **Doctor Panel v2** | [`frontend/doctor-panel-v2/`](./frontend/doctor-panel-v2) | Next.js 14, React 18, TypeScript, Tailwind CSS v4, Radix UI | `http://localhost:3002` |
| **Admin Oversight Panel** | [`frontend/admin-panel/`](./frontend/admin-panel) | Zero-dependency Node HTTP Server + Tailwind CDN UI | `http://localhost:3003` |

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Backend Runtime & API** | Node.js (ES Modules), Express `5.1`, `cors`, `dotenv`, `express-rate-limit` |
| **Database & ODM** | MongoDB, Mongoose `8.18` (User discriminator hierarchy: `PATIENT`, `DOCTOR`, `ADMIN`) |
| **Authentication & Security** | Phone + 6-digit OTP (`crypto.randomInt`), JWT (`jsonwebtoken`), RBAC middleware, Socket.IO JWT verification |
| **Real-Time & Video** | WebRTC (`RTCPeerConnection`, `getUserMedia`, `getDisplayMedia`), Socket.IO `4.8` |
| **SMS / Notifications** | Twilio SDK `5.9` (with automatic `[DEV SMS]` console fallback when Twilio credentials are omitted) |
| **Frontend Apps** | Next.js `14.2`, React `18`, TypeScript `5`, Tailwind CSS `4`, Radix UI / shadcn/ui, Lucide Icons |
| **PDF Generation** | `jspdf` (client-side formatted `.pdf` e-prescription generation) |
| **Quality & Testing** | Node built-in test runner (`node --test`), ESLint 8 (`eslint-config-next`), TypeScript (`tsc --noEmit`) |

---

## 📁 Repository Structure

```text
telemedicine/
├── README.md
├── backend/
│   ├── .env.example
│   ├── mongoClient.js                  # MongoDB connection + automatic email_1 partial index migration
│   ├── package.json
│   ├── scripts/
│   │   └── seedAdmin.js                # CLI script to seed initial ADMIN user
│   ├── tests/
│   │   └── api.test.js                 # Unit & HTTP route auth-guard test suite
│   └── src/
│       ├── app.js                      # Express app, CORS, JSON parser (10mb), route mounting
│       ├── server.js                   # HTTP + Socket.IO server with JWT handshake & room validation
│       ├── config/
│       │   └── symptomToSpeciality.js  # Symptom ID -> medical specialities rule mapping
│       ├── controllers/
│       │   ├── admin.controller.js     # Verify doctors, list users/appointments, analytics, suspend/activate
│       │   ├── adminAuth.controller.js # Admin OTP auth
│       │   ├── appointment.controller.js
│       │   ├── auth.controller.js      # Patient OTP auth
│       │   ├── doctor.controller.js    # Registration, search, verified listing, availability string
│       │   ├── doctorAuth.controller.js# Doctor OTP auth (requires verified & active)
│       │   ├── notification.controller.js
│       │   ├── patient.controller.js   # Symptom submission & suggested doctors
│       │   ├── profile.controller.js   # Role-aware profile get/update
│       │   └── queue.controller.js     # Instant consultation queue & session lifecycle
│       ├── middleware/
│       │   ├── auth.js                 # JWT verification + active account enforcement
│       │   └── roleAuth.js             # Role-based access control
│       ├── models/                     # 14 Mongoose schemas (User, Doctor, Patient, Admin, etc.)
│       ├── routes/                     # 13 modular Express routers
│       ├── services/
│       │   ├── otp.service.js          # Cryptographic OTP generator
│       │   └── sms.service.js          # Twilio SMS sender + dev console fallback
│       └── utils/
│           ├── geo.js                  # Haversine great-circle distance calculation
│           └── phone.js                # +91 phone normalization & candidate lookup
└── frontend/
    ├── patient-app/                    # Patient Next.js 14 portal (:3000)
    ├── doctor-panel-v2/                # Doctor Next.js 14 portal (:3002)
    └── admin-panel/                    # Admin Node-served portal (:3003)
```

---

## ✨ Features by Portal

### 👩‍⚕️ Patient App (`:3000`)
- **Phone + OTP Login (`/login`):** Indian `+91` phone validation, OTP verification, automatic routing to profile completion or dashboard.
- **Profile Management (`/profile`):** Demographics, DOB, gender, email, blood group, allergies, medical history, and emergency contact.
- **3-Step Symptom Checker (`/symptoms`) & Suggested Doctors (`/suggested-doctors`):** Select from 12 common symptoms or enter free-text symptoms, duration, and severity; persists history and recommends verified specialists.
- **Doctor Search (`/search`):** Filter verified active doctors by name, speciality, location, and online/busy/offline status.
- **Appointment Booking & Queue Join (`/appointment/[doctorId]`):** Choose between **Instant Consultation (Join Queue)** or **Schedule Appointment** using deterministic slots derived from the doctor's weekly availability.
- **Live Waiting Room (`/queue`):** Real-time Socket.IO queue position updates (`join-queue` / `queue-updated`), wait estimates, leave queue, and automatic redirect when the doctor admits you.
- **1:1 Video Consultation (`/consult/[appointmentId]`):** Pre-call consent prompt, WebRTC video/audio with ICE candidate buffering, mute/camera toggles, real-time chat, and inline downloadable file attachments (`<= 2MB`).
- **Dashboard (`/dashboard`):** Upcoming appointments, one-click Join, inline **Reschedule**, **Cancel**, and header **Notification Bell**.
- **Medical Records & PDF E-Prescriptions (`/records`):** Upload medical reports/imaging (`<= 5MB`), preview images/PDFs, download or delete records, view doctor-issued e-prescriptions, download formatted `.pdf` prescriptions, and view consultation history.
- **Nearest CSC Finder (`/csc-finder`):** Browser geolocation distance sorting (Haversine km), search by city/state/PIN code, Google Maps directions, and click-to-call.

### 👨‍⚕️ Doctor Panel v2 (`:3002`)
- **Doctor Registration (`/register`) & OTP Login (`/login`):** License number, qualifications, speciality, experience, languages, location; login gated on admin verification and active status.
- **Practice Dashboard (`/dashboard`):** Live queue count, today's & upcoming appointments, issued prescription count, recent activity, one-click queue admission, and quick actions.
- **Live Patient Queue (`/queue`):** Real-time Socket.IO updates, inspect waiting patient allergies/history, **Admit** next or specific patient (auto-creates `ConsultationSession` + `Consultation` room), or remove from queue.
- **Appointments (`/appointments`):** Filter by status/search, join call, mark completed, or cancel.
- **Availability & Live Status (`/availability`):** Switch between `online`, `busy`, and `offline`, and configure weekly consultation hours.
- **Profile (`/profile`):** Manage bio, qualifications, speciality, experience, location, and languages.
- **1:1 Video Consultation (`/consult/[appointmentId]`):** Consent gate, WebRTC video/audio, **Screen Sharing**, real-time chat with file attachments (`<= 2MB`), **Patient EHR Tab** (displays patient allergies, history, and uploaded medical records for download), **In-Call Notes**, and **In-Call E-Prescription** issuance.
- **Standalone E-Prescriptions (`/prescriptions`) & Clinical Notes (`/notes`):** Create, draft/issue, search, delete notes, and download formatted `.pdf` prescriptions.

### 🛡 Admin Oversight Panel (`:3003`)
- **Admin OTP Sign-In:** Authenticated exclusively for `ADMIN` accounts.
- **Platform Analytics & Health KPIs:** Total/verified/pending/online doctors, registered patients, appointment counts, call completion rate, prescription/record counts, and server uptime.
- **Doctor Verification & Account Controls:** Verify or revoke doctor licenses (`Verify Doctor` / `Revoke`) and suspend or reactivate doctor and patient accounts (`Suspend` / `Activate`).
- **CSC Center Management:** View, add (with lat/lng coordinates), and delete Common Service Centers.
- **Patients & Appointments Oversight:** Inspect registered patients and recent platform appointments.

---

## 🗄 Database Schema Overview

All models reside in [`backend/src/models/`](./backend/src/models):

| Model | Collection | Description |
|---|---|---|
| `User` | `users` | Base schema (`role` discriminator: `PATIENT`, `DOCTOR`, `ADMIN`; `phone` unique; `email` partial unique index; `active` boolean) |
| `Patient` | `users` | Discriminator adding `bloodGroup`, `allergies`, `history`, `emergencyContact`, `healthRecords` |
| `Doctor` | `users` | Discriminator adding `speciality`, `qualifications`, `experience`, `licenseNumber` (unique), `verified`, `status`, `availability`, `languages`, `location`, `queueCount` |
| `Admin` | `users` | Discriminator adding `permissions`, `staffId` |
| `Otp` | `otps` | Temporary 6-digit OTP records with 5-minute `expires` timestamp |
| `Symptom` | `symptoms` | Saved patient symptom submissions (`symptoms[]`, `additionalInfo`, `duration`, `severity`) |
| `Appointment` | `appointments` | Scheduled/instant bookings (`doctor`, `patient`, `datetime`, `reason`, `type`, `status`) |
| `DoctorQueue` | `doctorqueues` | Per-doctor waiting queue entries (`patient`, `reason`, `requestedAt`, `notified`) |
| `ConsultationSession` | `consultationsessions` | Active/completed queue consultation lifecycle (`doctor`, `patient`, `startedAt`, `endedAt`, `status`) |
| `Consultation` | `consultations` | Video room metadata, `consentGivenByDoctor`, `consentGivenByPatient`, and embedded `messages[]` (text + `fileData`) |
| `Prescription` | `prescriptions` | Doctor-issued prescriptions (`diagnosis`, `medications[]`, `notes`, `status`, `issuedAt`) |
| `ConsultationNote` | `consultationnotes` | Doctor clinical notes (`category`, `title`, `content`, `tags[]`) |
| `MedicalRecord` | `medicalrecords` | Patient-uploaded reports/scans (`title`, `category`, `fileName`, `mimeType`, `fileSize`, `fileData`) |
| `Notification` | `notifications` | In-app/SMS notifications (`recipient`, `title`, `message`, `type`, `read`, `sent`, `link`) |
| `CscCenter` | `csccenters` | CSC directory with `lat`, `lng`, `pincode`, `state`, `openHours`, `services[]` |

---

## 🔌 REST API & Socket.IO Reference

Base URL: `http://localhost:3001/api` (Health check: `GET /` -> `"Telemedicine API Running!"`)

### Auth (`/api/auth`) — Rate-Limited
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/send-otp` | Public | Send OTP for patient login (`{ phone }`) |
| `POST` | `/auth/verify-otp` | Public | Verify patient OTP, create `Patient` if new, return JWT |
| `POST` | `/auth/doctor/send-otp` | Public | Send OTP for verified, active doctor |
| `POST` | `/auth/doctor/verify-otp` | Public | Verify doctor OTP, return JWT |
| `POST` | `/auth/admin/send-otp` | Public | Send OTP for seeded admin |
| `POST` | `/auth/admin/verify-otp` | Public | Verify admin OTP, return JWT |

### Profile, Doctors & Patient (`/api/profile`, `/api/doctor`, `/api/patient`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` / `PUT` | `/profile` | JWT | Get or update current Patient/Doctor profile & doctor availability/status |
| `POST` | `/doctor/register` | Public | Register a new doctor (`verified: false` by default) |
| `GET` | `/doctor` | Public | Search active doctors (`?speciality=&name=&verified=`) |
| `GET` | `/doctor/all` | Public | List verified, active doctors formatted for search |
| `GET` | `/doctor/:id` | Public | Get single doctor details & schedule |
| `POST` / `GET` | `/patient/symptoms` | JWT | Submit or fetch patient symptom history |
| `POST` | `/patient/suggested-doctors` | Public | Map symptoms/description to verified active doctors |

### Appointments & Queue (`/api/appointments`, `/api/queue`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/appointments` | JWT (`PATIENT`) | Book scheduled appointment |
| `GET` | `/appointments` | JWT | List appointments scoped to caller (`?date=&status=&limit=`) |
| `PATCH` | `/appointments/:id/status` | JWT | Doctor updates status; Patient can cancel own |
| `PATCH` | `/appointments/:id/reschedule` | JWT | Reschedule appointment `datetime` |
| `POST` | `/queue/join` | JWT (`PATIENT`) | Join doctor's instant waiting queue |
| `POST` | `/queue/leave` | JWT | Leave or remove patient from queue |
| `POST` | `/queue/start-next` | JWT (`DOCTOR`) | Admit next/specific patient & create consultation room |
| `POST` | `/queue/end` | JWT | End active consultation session |
| `GET` | `/queue` | JWT | Get current queue for `?doctor=<id>` |

### Consultations, Clinical & Records (`/api/consultations`, `/api/prescriptions`, `/api/notes`, `/api/records`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` / `POST` | `/consultations/:appointmentId` / `/consultations` | JWT | Fetch/create consultation room (auto-bootstraps from `Appointment`) |
| `PATCH` | `/consultations/:appointmentId/consent` | JWT | Record doctor/patient pre-call consent |
| `POST` | `/consultations/:appointmentId/messages` | JWT | Persist text or file (`fileData`) chat message |
| `PATCH` | `/consultations/:appointmentId/end` | JWT | Mark consultation & linked appointment completed |
| `GET` / `POST` / `PATCH` | `/prescriptions` / `/:id` | JWT | Doctor creates/updates prescriptions; Patient reads own |
| `GET` / `POST` / `PATCH` / `DELETE` | `/notes` / `/:id` | JWT (`DOCTOR`) | Doctor clinical notes CRUD |
| `GET` / `POST` / `DELETE` | `/records` / `/:id` | JWT | Patient uploads/deletes medical records; Doctor views by `?patientId=` |

### Notifications, CSC & Admin (`/api/notifications`, `/api/csc`, `/api/admin`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/notifications` | JWT | List user notifications & `unreadCount` |
| `PATCH` | `/notifications/:id/read` & `/read-all` | JWT | Mark one or all notifications read |
| `POST` | `/notifications/send` | JWT (`ADMIN`) | Dispatch pending SMS notifications |
| `GET` | `/csc` | Public | Search CSC centers (`?q=&lat=&lng=`, auto-seeds defaults, sorts by km) |
| `POST` / `DELETE` | `/csc` / `/csc/:id` | JWT (`ADMIN`) | Add or delete CSC centers |
| `POST` | `/admin/verify-doctor` | JWT (`ADMIN`) | Verify or revoke doctor license |
| `GET` | `/admin/doctors` / `/patients` / `/appointments` / `/analytics` | JWT (`ADMIN`) | Oversight listings & platform analytics |
| `PATCH` | `/admin/users/:id/status` | JWT (`ADMIN`) | Activate or suspend a doctor/patient account |

### Socket.IO Events (`http://localhost:3001`)
- **Handshake Auth:** Clients connect with `io(SOCKET_URL, { auth: { token } })`. Invalid or missing JWTs are rejected by `io.use(...)`.
- **Events:**
  - `join-room` (`roomId`) -> validates participant authorization and emits `user-joined`
  - `join-queue` (`doctorId`) -> joins `queue:<doctorId>` for real-time `queue-updated` & `startedConsultation` notifications
  - `offer`, `answer`, `candidate` -> WebRTC SDP/ICE relay inside `roomId`
  - `chat-message` (`roomId`, `payload`) -> real-time chat & inline attachment relay
  - `leave-room` (`roomId`) -> emits `user-left`

---

## ⚙️ Environment Variables

### `backend/.env` (see [`backend/.env.example`](./backend/.env.example))
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/telemedicine
JWT_SECRET=replace-with-a-long-random-secret

# Optional Twilio SMS credentials (if blank in dev, OTPs print to backend console)
TWILIO_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM=

# Optional Admin Seed Overrides
ADMIN_PHONE=+919999999999
ADMIN_NAME=Platform Admin
ADMIN_STAFF_ID=ADM-001
```

### Frontend Apps (Optional Overrides)
Both [`frontend/patient-app/.env.example`](./frontend/patient-app/.env.example) and [`frontend/doctor-panel-v2/.env.example`](./frontend/doctor-panel-v2/.env.example) default to `http://localhost:3001`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# Optional WebRTC TURN server (recommended for strict NAT / mobile networks)
NEXT_PUBLIC_TURN_URL=
NEXT_PUBLIC_TURN_USERNAME=
NEXT_PUBLIC_TURN_CREDENTIAL=
```
For [`frontend/admin-panel/`](./frontend/admin-panel), defaults are `PORT=3003` and `API_URL=http://localhost:3001/api` (pass via shell environment variables if overriding).

---

## 🚀 Step-by-Step Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/princekumardevs/telemedicine.git
cd telemedicine
```

### 2. Configure, Seed & Start the Backend (`:3001`)
```bash
cd backend
npm install
```
Create `.env`:
- **PowerShell:** `Copy-Item .env.example .env`
- **bash/macOS/Linux:** `cp .env.example .env`

Fill in `MONGODB_URI` and `JWT_SECRET` in `backend/.env`, then seed the Admin account and start the server:
```bash
npm run seed:admin   # Seeds Admin (+919999999999) and verifies DB connection
npm run dev          # Starts Express API + Socket.IO on http://localhost:3001
```
Open `http://localhost:3001/` -> expected response: `Telemedicine API Running!`.

### 3. Start Patient App (`:3000`)
In a **2nd terminal**:
```bash
cd frontend/patient-app
npm install
npm run dev
```

### 4. Start Doctor Panel v2 (`:3002`)
In a **3rd terminal**:
```bash
cd frontend/doctor-panel-v2
npm install
npx next dev -p 3002
```

### 5. Start Admin Oversight Panel (`:3003`)
In a **4th terminal** (no `npm install` needed):
```bash
cd frontend/admin-panel
npm start
```

---

## 🧪 End-to-End Manual Testing Guide

> **Tips for Local Testing:**
> - **Where to find OTPs:** When Twilio credentials are left blank in `backend/.env`, every OTP is printed in the **backend terminal** (`[DEV SMS] To: +91... | Your OTP ... is: XXXXXX`).
> - **Separate Phone Numbers:** Use three distinct 10-digit mobile numbers for **Admin** (`9999999999`), **Doctor**, and **Patient** (one role per phone number).
> - **Separate Browser Sessions:** Open Patient App (`:3000`) in an **Incognito/Private window** or a second browser so sessions and `localStorage` do not collide.

### Test 1: Admin Login & CSC Management (`http://localhost:3003`)
1. Open `http://localhost:3003`, enter `9999999999`, and click **Send Admin OTP**.
2. Copy the 6-digit OTP from the backend terminal, enter it, and click **Verify & Enter Dashboard**.
3. Verify the KPI cards (**Doctors**, **Patients**, **Appointments & Calls**, **System Health**) load.
4. Open the **CSC Centers** tab, add a test CSC center, and delete it to confirm admin CRUD works.

### Test 2: Doctor Registration & Admin Verification (`:3002` -> `:3003`)
1. Open `http://localhost:3002/register` and register a doctor with phone `9111111111`, speciality `General Medicine`, a unique license number, experience, and at least one qualification.
2. Attempt login at `http://localhost:3002/login` with `9111111111` -> confirm it is blocked (`Doctor not verified by admin.`).
3. In Admin Panel (`:3003`), click **Refresh** -> **Doctors Verification** tab -> click **Verify Doctor**.

### Test 3: Doctor Login, Availability & Profile (`http://localhost:3002`)
1. Log in at `http://localhost:3002/login` with `9111111111` + OTP from backend console.
2. Check the header **Bell** (`Account Verified` notification) and test the **Globe** language switcher (`EN`, `हिंदी`, `বাংলা`, `தமிழ்`, `తెలుగు`, `मराठी`).
3. Open **Availability** (`/availability`), set Live Consultation Status to **online**, adjust weekly schedule, and click **Save Changes**.
4. Open **Profile** (`/profile`), update bio/location/languages, and click **Save Profile**.

### Test 4: Patient OTP Login, Profile & Symptom Triage (`http://localhost:3000`)
1. In an Incognito window, open `http://localhost:3000/login`, enter `9222222222`, click **Send OTP**, and verify with the console OTP.
2. Complete `/profile` (name, gender, DOB, blood group, allergies, emergency contact) and save -> redirects to `/dashboard`.
3. Open **Check Symptoms** (`/symptoms`), pick **Fever** and **Cough**, choose duration & severity, and submit -> confirm `/suggested-doctors` displays your verified online doctor.
4. Also test **Find Doctors** (`/search`) with name, speciality, and availability filters.

### Test 5: Appointment Booking, Reschedule & Cancel (`:3000` <-> `:3002`)
1. Click **Book Now** on your doctor (`/appointment/[doctorId]`), select **Schedule Appointment**, pick a date & time slot, add a reason, and book.
2. On Patient `/dashboard`, click **Reschedule**, pick a new date/time, and click **Save** -> verify notifications appear in both Patient and Doctor header bells.
3. Confirm the appointment appears on Doctor `/appointments` (`:3002/appointments`), and optionally test **Cancel** / **Complete**.

### Test 6: Instant Queue & 1:1 WebRTC Video Call (`:3000` <-> `:3002`)
1. On Patient `/appointment/[doctorId]`, choose **Instant Consultation (Join Queue)** -> enters `/queue` waiting room.
2. On Doctor `/queue` (`:3002/queue`), confirm the patient appears automatically and click **Admit** (or **Admit Next Patient**).
3. Verify the Patient's `/queue` page automatically redirects to `/consult/[appointmentId]` and the Doctor enters `/consult/[appointmentId]`.
4. Accept the **Consent** prompt on both sides (**I Consent & Join Call** / **Join Video Room**).
5. Test live video/audio, mute/camera toggles, Doctor **Share Screen**, real-time **Chat**, and **Attach File (`<= 2MB`)** download on the peer's screen.

### Test 7: In-Call Records, Clinical Notes & PDF E-Prescriptions
1. On Patient `/records` (or before/during the call), upload a `.pdf` or image (`<= 5MB`), test **View** and **Download**.
2. In Doctor's consultation room (`/consult/[appointmentId]`):
   - Open the **Patient** tab -> confirm uploaded medical records appear for download.
   - Open the **Notes** tab -> save a clinical note.
   - Open the **Rx** tab -> add diagnosis + medication(s) and click **Issue E-Prescription**.
3. Click **End Call** -> open Doctor `/notes` & `/prescriptions` and Patient `/records` -> **Prescriptions** tab -> click **Download** to verify the generated `.pdf` e-prescription.

### Test 8: CSC Geolocation Finder, Multilingual UI & Account Suspension
1. Open Patient **Find CSC** (`/csc-finder`), allow geolocation to sort centers by km distance, and search by city or PIN (`110001`, `Jaipur`, `Pune`, `Chennai`).
2. Switch languages in the header on both portals and reload to confirm `localStorage` persistence.
3. In Admin Panel (`:3003`), test **Suspend** / **Activate** on a test account and check updated **Analytics** counts.

---

## ✅ Automated Verification

```bash
# 1. Backend unit & HTTP route auth-guard tests
cd backend && npm test

# 2. Patient App lint, TypeScript & production build
cd frontend/patient-app && npm run lint && npx tsc --noEmit && npm run build

# 3. Doctor Panel v2 lint, TypeScript & production build
cd frontend/doctor-panel-v2 && npm run lint && npx tsc --noEmit && npm run build
```

---

## 🔒 Security, Compliance & Roadmap

### Implemented Safeguards
- **Rate Limiting:** `express-rate-limit` protects OTP send/verify endpoints against brute-force/spam.
- **Strict RBAC & Account Status:** Role middleware + `active` status check in JWT auth and OTP login.
- **Socket.IO Authorization:** JWT verification on handshake and participant verification on `join-room`.
- **Consent Gate:** Explicit patient and doctor consent before joining WebRTC media sessions, persisted to MongoDB.
- **Safe Database Indexes:** Partial unique index on `users.email` with automatic legacy index migration in `mongoClient.js`.

### Post-MVP & Production Roadmap
- **Infrastructure:** Provision hosted TURN servers (`NEXT_PUBLIC_TURN_*`), migrate medical record uploads from MongoDB base64 to encrypted S3/GCS object storage, and add a scheduled cron worker for pre-appointment SMS reminders.
- **Testing:** Add MongoDB-backed integration tests and browser E2E tests (Playwright).
- **Phase 2 Features:** Immutable EHR audit logs, labs & Jan Aushadhi pharmacy integration, consent-gated call recording & transcription, AI-assisted symptom triage, specialist referrals, and expanding UI translations across all 22 official Indian languages.
