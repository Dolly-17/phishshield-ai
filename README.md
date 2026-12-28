# 🛡️ PhishShield AI — Autonomous Phishing & Threat Intelligence Platform

[![Live Application](https://img.shields.io/badge/Live%20App-Vercel-black?logo=vercel&logoColor=white)](https://phishshield-ai-kappa.vercel.app)
[![API Status](https://img.shields.io/badge/API%20Status-Render%20Live-46E3B7?logo=render&logoColor=white)](https://phishshield-ai-ox9p.onrender.com)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014%2F15-black?logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20(Supabase)-336791?logo=postgresql&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Tests](https://img.shields.io/badge/Tests-7%2F7%20Passing%20(100%25)-success)](#automated-testing-suite)

> An enterprise-grade, full-stack cybersecurity web platform that inspects suspicious URLs and social engineering email payloads in real time. Built with heuristic DNA analysis, VirusTotal v3 multi-vendor antivirus threat intelligence, and cloud PostgreSQL telemetry.

---

## 📌 Executive Summary

Phishing and credential harvesting represent over **91% of modern cyber incidents**. Attackers constantly spin up thousands of ephemeral zero-day domains that legacy blacklists fail to flag in time.

**PhishShield AI** solves this through **Defense-in-Depth**:
1. **Zero-Day Heuristic Analysis:** 10 structural inspection rules examine URLs for brand impersonation, raw IP hostnames, high-risk TLDs, and obfuscated `@` redirects before blacklists even index them.
2. **Global Threat Aggregation:** Integrates with the **VirusTotal v3 REST API** to query 70+ antivirus engines (Kaspersky, Google Safe Browsing, BitDefender, Sophos) simultaneously.
3. **Social Engineering NLP Engine:** Parses email content for psychological panic triggers, credential theft phrases, lottery fraud, and hidden malicious links.
4. **Cloud Telemetry & Incident Audit Trail:** Auto-saves scans to a Supabase PostgreSQL database, tracks personal threat metrics, and provides an administrative console for dynamic heuristic tuning.

---

## 🏗️ System Architecture

```text
                                  ┌───────────────────────────────┐
                                  │      User / Browser           │
                                  │   (Next.js + Tailwind UI)     │
                                  └───────────────┬───────────────┘
                                                  │ HTTPS / REST
                                                  ▼
                                  ┌───────────────────────────────┐
                                  │      Node.js / Express API    │
                                  │       Port: 5000              │
                                  └───┬───────────┬───────────┬───┘
                                      │           │           │
                 ┌────────────────────┘           │           └────────────────────┐
                 ▼                                ▼                                ▼
   ┌───────────────────────────┐    ┌───────────────────────────┐    ┌───────────────────────────┐
   │    Heuristic Engine       │    │   VirusTotal v3 API       │    │  Supabase (PostgreSQL)    │
   │ 10 Structural URL Checks  │    │  70+ Global Antivirus     │    │ Users, Telemetry, Reports │
   │ + Social Engineering NLP  │    │      Security Scanners    │    │ Dynamic Phishing Keywords │
   └───────────────────────────┘    └───────────────────────────┘    └───────────────────────────┘
```

---

## 🚀 Key Features

### 👤 User Capabilities
* **Interactive Threat Scanner:** Dual-tab interface for evaluating raw web domains or full email/SMS text snippets.
* **Instant Demo Triggers:** Built-in test buttons for zero-click evaluation of real-world phishing vs. benign sites.
* **Security Operations Center (SOC) Dashboard:** Real-time metrics tracking Total Scans, Benign Targets, Suspicious Warnings, and Neutralized Threats.
* **Audit Trail History (`/history`):** Complete historical evaluation log with keyword search, threat level filters (`HIGH`, `MEDIUM`, `SAFE`), and expandable technical findings.
* **Threat Telemetry Ingestion (`/report`):** Crowdsourced incident reporting form enabling users to submit zero-day phishing campaigns.

### 👑 Administrator Capabilities (RBAC)
* **Role-Based Access Control:** Strict JWT token verification ensuring only accounts with `role: 'admin'` can access administrative endpoints.
* **Dynamic Keyword Tuning:** Inject or remove phishing trigger phrases and severity point weights into the live detection engine without restarting the server.
* **Incident Report Triage:** Review and resolve user-submitted security incident reports.
* **Analyst User Audit:** Monitor all registered security accounts and roles across the platform.

---

## 🧪 Automated Testing Suite

This repository includes an automated verification test suite. To run the automated tests:

```bash
cd backend
npm test
```

### Test Coverage Breakdown
```text
🔒 Starting PhishShield AI Automated Test Suite...

--- [Test Group 1: URL Heuristic Detection Engine] ---
  ✅ PASS: Should flag Insecure HTTP protocol with risk penalty
  ✅ PASS: Should flag raw IP addresses in hostname as HIGH risk
  ✅ PASS: Should flag Brand Impersonation against official domains
  ✅ PASS: Should validate legitimate benign domains as SAFE with 0 risk
  ✅ PASS: Should detect and penalize high-risk TLDs (.xyz, .top, .buzz)

--- [Test Group 2: Input Sanitization & Bounds Checks] ---
  ✅ PASS: Should handle malformed / corrupted URLs gracefully
  ✅ PASS: Should keep Risk Score strictly bounded between 0 and 100

=========================================
  Tests Completed: 7/7 Passed (100%)
=========================================
```

---

## 📦 Project Structure

```text
ai-phishing-detector/
├── .gitignore                    # Root ignore rule preventing node_modules & .env leaks
├── README.md                     # Master documentation
│
├── backend/                      # Node.js + Express REST API
│   ├── .env.example              # Template environment variables
│   ├── package.json              # Backend dependencies & test scripts
│   ├── server.js                 # Express server configuration & route mounts
│   ├── supabaseClient.js         # Cloud PostgreSQL connection client
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT token validation & optional user detection
│   │   └── adminMiddleware.js    # Strict RBAC guard for admin endpoints
│   ├── routes/
│   │   ├── auth.js               # Registration, Login, and Profile verification
│   │   ├── scan.js               # URL scanner, Email parser, History & Stats APIs
│   │   └── admin.js              # Administrative stats, keywords, and triage APIs
│   ├── services/
│   │   ├── urlAnalyzer.js        # 10-rule heuristic URL structural engine
│   │   ├── virusTotal.js         # VirusTotal API v3 multi-engine client
│   │   └── emailAnalyzer.js      # Social engineering NLP & urgency parser
│   └── test/
│       └── api.test.js           # Automated test suite
│
└── frontend/                     # Next.js 14/15 + Tailwind CSS v4 Client
    ├── .env.example              # Template client environment variables
    ├── package.json              # Frontend dependencies
    └── src/
        ├── app/
        │   ├── layout.js         # Root layout with dark cybersecurity theme & AuthProvider
        │   ├── globals.css       # Tailwind v4 import & custom scrollbars
        │   ├── page.js           # High-converting cybersecurity landing page
        │   ├── login/page.js     # Analyst sign-in portal
        │   ├── register/page.js  # Account registration portal
        │   ├── dashboard/page.js # SOC Telemetry Dashboard & Threat Meter
        │   ├── scanner/page.js   # Interactive threat inspection console
        │   ├── history/page.js   # Audit trail with filters & search
        │   ├── report/page.js    # Threat ingestion & incident reporting
        │   └── admin/page.js     # Admin command center (Keywords, Reports, Users)
        ├── components/
        │   └── Navbar.js         # Global navigation bar with RBAC badge awareness
        └── context/
            └── AuthContext.js    # JWT state management & browser persistence

---

## 🛠️ Local Installation & Setup Guide

Follow these steps to run the complete platform on your local machine.

### Prerequisites
* Node.js v18.x or higher installed (`node -v`)
* Git installed (`git -v`)
* Free Supabase account for cloud PostgreSQL

### Step 1: Clone Repository & Configure Environment Variables
```bash
git clone https://github.com/YOUR_USERNAME/ai-phishing-detection-platform.git
cd ai-phishing-detection-platform
```

#### Configure Backend `.env`:
Create `backend/.env` (use `backend/.env.example` as reference):
```env
PORT=5000
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your_supabase_anon_public_key
JWT_SECRET=your_jwt_secret_phrase_here
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here
```

#### Configure Frontend `.env.local`:
Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

### Step 2: Database Setup (Supabase PostgreSQL)
1. Create a free project at [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in Supabase and execute the following schema:

```sql
-- 1. Users Table
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Scan History Table
CREATE TABLE scan_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  scan_type TEXT NOT NULL,
  content TEXT NOT NULL,
  risk_score INTEGER NOT NULL,
  risk_level TEXT NOT NULL,
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Incident Reports Table
CREATE TABLE reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Suspicious Phishing Keywords Table
CREATE TABLE suspicious_keywords (
  id SERIAL PRIMARY KEY,
  keyword TEXT UNIQUE NOT NULL,
  points INTEGER DEFAULT 15,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Starter Keywords
INSERT INTO suspicious_keywords (keyword, points) VALUES
('verify immediately', 25),
('account suspended', 30),
('urgent action required', 25),
('confirm your password', 30),
('unusual login attempt', 20),
('bank account', 15),
('click the link below', 15),
('won a lottery', 30),
('free gift', 20),
('update billing information', 25);

-- 6. Unlock Permissions for Express Client
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE scan_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE reports DISABLE ROW LEVEL SECURITY;
ALTER TABLE suspicious_keywords DISABLE ROW LEVEL SECURITY;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
```

---

### Step 3: Run the Backend Server
```bash
cd backend
npm install
npm run dev
```
* Backend runs on: `http://localhost:5000`

---

### Step 4: Run the Frontend Client
Open a second terminal window:
```bash
cd frontend
npm install
npm run dev
```
* Frontend runs on: `http://localhost:3000`

---

## 🔒 REST API Reference Table

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user account with hashed password |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and receive 7-day JWT token |
| `GET` | `/api/auth/me` | Protected | Return currently authenticated user profile & role |
| `POST` | `/api/scan/url` | Optional Auth | Inspect URL with 10 Heuristics + VirusTotal (auto-saves if logged in) |
| `POST` | `/api/scan/email` | Optional Auth | Parse text for social engineering triggers & embedded links |
| `GET` | `/api/scan/history` | Protected | Retrieve user audit trail of evaluated threats |
| `GET` | `/api/scan/stats` | Protected | Calculate telemetry counts (Total, Benign, Suspicious, High Risk) |
| `POST` | `/api/scan/report` | Protected | Submit crowdsourced zero-day threat incident report |
| `DELETE` | `/api/scan/history/:id` | Protected | Delete specific scan log from user audit trail |
| `GET` | `/api/admin/stats` | Admin Only | Global platform analytics & high-risk threat totals |
| `GET` | `/api/admin/users` | Admin Only | Audit registered analyst accounts |
| `GET` | `/api/admin/reports` | Admin Only | Fetch crowdsourced incident report queue |
| `DELETE` | `/api/admin/reports/:id` | Admin Only | Resolve / delete reported threat incident |
| `GET` | `/api/admin/keywords` | Admin Only | Fetch dynamic heuristic database triggers |
| `POST` | `/api/admin/keywords` | Admin Only | Inject new zero-day trigger phrase into engine |
| `DELETE` | `/api/admin/keywords/:id` | Admin Only | Remove trigger phrase from heuristic engine |

---

## 🛡️ License

Distributed under the **MIT License**. Free for educational and organizational use.


[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?logo=vercel&logoColor=white)](https://phishshield-ai-kappa.vercel.app/)
[![API Status](https://img.shields.io/badge/API-Render-46E3B7?logo=render&logoColor=white)](https://phishshield-ai-ox9p.onrender.com/)