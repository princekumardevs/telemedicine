# Government Telemedicine Platform (MVP)

This repository implements the **Minimum Viable Product (MVP)** for **Sehat Sarathi**, a Government-run Telemedicine Platform enabling **free, secure, and accessible healthcare consultations** across India.

---

## Architecture & Applications

- **[backend/](file:///d:/Projects/telemedicine/backend)** — Express 5 + Mongoose + Socket.IO server (`PORT=3001`) handling OTP authentication, role-based access control (`PATIENT`, `DOCTOR`, `ADMIN`), symptom-to-speciality recommendations, appointments, live consultation queues, WebRTC signaling & chat, e-prescriptions, clinical notes, medical records, notifications, CSC locator, and admin analytics.
- **[frontend/patient-app/](file:///d:/Projects/telemedicine/frontend/patient-app)** — Next.js 14 Patient Portal (`PORT=3000`): OTP login, profile management, symptom checker, doctor search, appointment booking & rescheduling, real-time waiting room queue, 1:1 WebRTC video/chat consultation with consent prompt, medical report uploads, PDF e-prescriptions, geolocation CSC finder, notifications, and multilingual UI (`en`, `hi`, `bn`, `ta`, `te`, `mr`).
- **[frontend/doctor-panel-v2/](file:///d:/Projects/telemedicine/frontend/doctor-panel-v2)** — Next.js 14 Doctor Portal (`PORT=3002`): doctor registration & OTP login, dashboard, live queue admission, appointment management, availability & status controls, 1:1 WebRTC video/screen-share/chat consultation with in-call patient records viewer, clinical notes, PDF e-prescriptions, notifications, and multilingual UI.
- **[frontend/admin-panel/](file:///d:/Projects/telemedicine/frontend/admin-panel)** — Lightweight Node-served Admin Oversight Portal (`PORT=3003`): Admin OTP login, platform KPIs & system health, doctor license verification/revocation, and patient/appointment tables.

---

## Local Setup & Running

### 1. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET (Twilio is optional in development; OTPs log to console)
npm install
npm run seed:admin   # Seeds default Admin (+919999999999)
npm run dev          # Starts API + Socket.IO on http://localhost:3001
```

### 2. Frontend Portals (separate terminals)
```bash
# Patient App (http://localhost:3000)
cd frontend/patient-app
npm install
npm run dev

# Doctor Panel v2 (http://localhost:3002)
cd frontend/doctor-panel-v2
npm install
npx next dev -p 3002

# Admin Panel (http://localhost:3003)
cd frontend/admin-panel
npm start
```

### 3. Verification & Tests
```bash
# Backend unit & route guard tests
cd backend && npm test

# Frontend TypeScript & production build checks
cd frontend/patient-app && npx tsc --noEmit && npm run build
cd frontend/doctor-panel-v2 && npx tsc --noEmit && npm run build
```

---

## Compliance & Roadmap Notes

- Zero patient fees; designed for deployment in government-approved data centers with TLS/DTLS-SRTP encryption, RBAC, and pre-consultation consent prompts.
- **Post-MVP Roadmap**: Labs & pharmacy integration, TURN server provisioning for strict NAT traversal, full audit logging, and AI-assisted triage.
