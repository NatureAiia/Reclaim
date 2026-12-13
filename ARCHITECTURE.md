# RECLAIM — System Architecture & Technical Specification

## 1. High-Level Architecture Overview
RECLAIM is engineered as a decoupled, multi-tier web application and Progressive Web App (PWA).

```
                      +---------------------------------------+
                      |       Client Layer (Web & PWA)        |
                      |  - React 19 + TypeScript + Vite       |
                      |  - Responsive Mobile-First CSS        |
                      |  - Service Worker (Offline Support)   |
                      +-------------------+-------------------+
                                          | HTTPS / WSS
                                          v
                      +---------------------------------------+
                      |     Reverse Proxy & Edge Gateway      |
                      |  - Nginx / TLS Termination            |
                      |  - Rate Limiting & Security Headers   |
                      +-------------------+-------------------+
                                          | Reverse Proxy
                                          v
                      +---------------------------------------+
                      |         FastAPI Application Server    |
                      |  - Async Route Handlers (/api/v1/*)   |
                      |  - Pydantic v2 Input/Output Models    |
                      |  - Authentication & Session Guard     |
                      |  - AI Integration & Safety Layer      |
                      |  - Background Task Dispatcher         |
                      +-------------------+-------------------+
                                          |
                     +--------------------+--------------------+
                     |                                         |
                     v                                         v
   +------------------------------------+   +------------------------------------+
   |     Primary Database Layer         |   |      AI Inference Service          |
   | - PostgreSQL (Production)          |   | - Abstracted Multi-Provider Engine |
   | - SQLite / aiosqlite (Dev/Local)   |   |   (Local / Gemini / Groq / OpenAI) |
   | - Relational integrity & indexes   |   | - Crisis Detection Gatekeeper      |
   +------------------------------------+   +------------------------------------+
```

---

## 2. Component Design & Directory Structure

```
reclaim/
├── backend/
│   ├── app/
│   │   ├── main.py                     # Entrypoint & FastAPI initialization
│   │   ├── core/                       # Core configurations, security & safety
│   │   │   ├── config.py               # Env vars, database URLs, auth secrets
│   │   │   ├── security.py             # Password hashing (bcrypt) & tokens
│   │   │   ├── safety.py               # Crisis & clinical guardrails
│   │   │   └── permissions.py          # RBAC & privacy blinding
│   │   ├── api/v1/                     # Versioned REST API endpoints
│   │   │   ├── auth.py                 # Login, register, logout, profile
│   │   │   ├── checkins.py             # Daily check-in & mood logs
│   │   │   ├── cravings.py             # Craving logging & analytics
│   │   │   ├── sos.py                  # Emergency grounding & panic actions
│   │   │   ├── journals.py             # Private journaling & tags
│   │   │   ├── goals.py                # Goals, habits & life rebuilding
│   │   │   ├── learning.py             # Psychoeducation courses & lessons
│   │   │   ├── community.py            # Anonymous posts, comments & reports
│   │   │   ├── ai.py                   # Multi-mode conversational companion
│   │   │   ├── providers.py            # Verified support directory
│   │   │   └── admin.py                # Admin KPIs & moderation queues
│   │   ├── models/                     # SQLAlchemy relational models
│   │   ├── schemas/                    # Pydantic v2 schemas
│   │   └── db.py                       # Engine, sessionmaker, auto-migrations
│   ├── requirements.txt
│   └── Dockerfile
├── src/                                # Frontend React + TypeScript application
│   ├── components/                     # Reusable UI primitives & layouts
│   ├── pages/                          # Views (Public, Dashboard, SOS, AI, etc.)
│   ├── api.js                          # Fetch wrapper with bearer auth & error handling
│   ├── reclaim.css                     # Brand styling & responsive design tokens
│   ├── App.jsx                         # Main application component & router
│   └── main.jsx                        # React root & service worker mount
├── public/                             # Public static assets & PWA manifest
│   ├── manifest.webmanifest            # PWA manifest
│   ├── sw.js                           # Offline caching service worker
│   └── reclaim.svg                     # Vector brand logo
├── deployment/                         # Production orchestration
│   ├── docker-compose.yml
│   └── nginx.conf
└── tests/                              # Automated test suites
    └── test_backend.py
```

---

## 3. Database Architecture & Relational Entities

The data model implements full relational consistency with foreign key constraints, timestamps, and indexes:

1. **`users`**: Primary account record (`id`, `email`, `hashed_password`, `role`, `status`, `created_at`).
2. **`sessions`**: Bearer token records with user agent, IP tracking, and expiry.
3. **`recovery_profiles`**: Addiction types, recovery goal (`abstinence`, `reduction`, etc.), sobriety anchor date, daily cost savings, daily time savings, personal "Why", emergency note.
4. **`checkins`**: Daily recovery assessments (`mood`, `craving`, `stress`, `sleep`, `triggers`, `notes`).
5. **`cravings`**: High-resolution urge events with duration, location context, and coping strategies.
6. **`journals` & `journal_tags`**: Private recovery writing, encrypted or blinded from admin access.
7. **`goals` & `habits`**: Behavioral life rebuilding anchors with streaks and category classification.
8. **`contacts`**: User's trusted circle with relationship and emergency SMS templates.
9. **`posts`, `post_likes`, `post_comments`**: Anonymous community sharing with pseudonyms.
10. **`reports` & `moderation_actions`**: User-flagged inappropriate content and admin resolution logs.
11. **`learning_progress`**: Tracking user progress across the 10 psychoeducation modules.
12. **`providers`**: Curated, verified medical, psychiatric, and 12-step/SMART support facilities.
13. **`ai_messages` & `ai_safety_events`**: Audit logs of AI companion dialogues and safety escalations.
14. **`admin_audit_logs`**: Immutable record of all administrative actions.

---

## 4. AI Companion Abstraction & Safety Pipeline

```
[ User Input ]
      |
      v
+-------------------------------+
|  1. Input Risk Assessment     | ---> High Risk / Crisis Detected?
+-------------------------------+             |
      |                                       | YES:
      | NO                                    v
      v                               +----------------------------------------+
+-------------------------------+     | Intercept with Emergency Crisis Modal: |
|  2. Privacy Context Assembly  |     | - Direct 988 / Emergency hotlines      |
|  - Recovery goals & triggers  |     | - Medical detox safety warnings        |
|  - Strictly NO private journal|     | - De-escalation & trusted contact SMS  |
+-------------------------------+     +----------------------------------------+
      |
      v
+-------------------------------+
|  3. Model Prompt Engine       |
|  - 6 Operating Modes          |
|  - CBT & MI Principles        |
+-------------------------------+
      |
      v
+-------------------------------+
|  4. Output Validation Gate    | ---> Violates Medical Non-Replacement?
+-------------------------------+             |
      | (Pass)                                | YES: Fallback to non-clinical support
      v
[ Streamed / Buffered Response ]
```
