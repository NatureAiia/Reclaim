# RECLAIM — Project Plan & Roadmap

## 1. Executive Summary & Vision
**RECLAIM** is a digital recovery companion and life-rebuilding platform designed to support individuals overcoming addictive and compulsive behaviours. Built around six foundational pillars (**Recovery, Mind, Connection, Education, Purpose, Support**), RECLAIM combines non-judgmental tracking, evidence-based psychoeducation, urgent craving management (Craving SOS), privacy-first recovery journaling, peer connection, and a multi-mode AI Recovery Companion engineered with clinical safety guardrails.

---

## 2. Multi-Disciplinary Roles & Responsibilities
- **Senior Software Architect:** Full-stack system architecture, API contracts, PostgreSQL/SQLite relational schemas, modular separation.
- **Product & UX/UI Designer:** Mobile-first responsive experience, calming Midnight Navy & Recovery Teal visual language, trauma-informed UI patterns.
- **Python FastAPI Engineer:** High-performance async REST API, Pydantic v2 schemas, JWT/cookie authentication, background tasks, rate limiting.
- **Database Architect:** Relational modeling (PostgreSQL + SQLite fallback), indexing, audit trails, and strict data isolation.
- **AI Integration & Safety Engineer:** Multi-mode LLM abstraction (OpenAI/Anthropic/Groq/Ollama/Local), prompt versioning, structured input/output safety gatekeeper, crisis detection.
- **Cybersecurity & Privacy Engineer:** Zero-knowledge principles for personal journals, password hashing (bcrypt), session tokens, CORS, CSRF, admin data blinding.
- **DevOps & QA Engineer:** Docker multi-stage builds, Nginx reverse proxy configurations, CI/CD automated linting (oxlint) and test suites.

---

## 3. Work Breakdown Structure (WBS) & Milestones

### Phase 1: Foundation & Architectural Planning (Completed)
- [x] Initial project audit of existing assets and dependencies.
- [x] Architectural design and technical specification documentation.
- [x] Git repository initialization and `.gitignore` hygiene.
- [x] Relational schema definition covering 40+ tables across recovery domains.

### Phase 2: Core Backend Engine & API Architecture (Completed)
- [x] FastAPI REST API with versioned `/api/v1` routes.
- [x] Hybrid PostgreSQL / SQLite storage abstraction with auto-migration.
- [x] Session & JWT authentication with password hashing, account lockout protection.
- [x] Onboarding profile service with multi-category addiction taxonomy & goal types.
- [x] Daily Check-In & Craving tracking with intensity scales (0–10) and trigger metrics.
- [x] Private Recovery Journal service with mood tags and encrypted entries.
- [x] Recovery Tracker with 9 milestone badges and financial/time savings calculation.
- [x] Life Rebuilding module: habit streaks, category goals, and "My Whys" vision anchors.
- [x] 10-module Evidence-Based Learning Centre with lesson progress persistence.
- [x] Anonymous peer-support community with posts, comments, reactions, and flagging.
- [x] Verified Professional Support Directory with 9 global & regional verified hotlines.
- [x] AI Recovery Companion engine with 6 operating modes and crisis escalation filter.
- [x] Administrative moderation platform with audit logging and strict journal privacy blinding.

### Phase 3: Frontend Experience & Mobile-First Interface (Completed)
- [x] Modern React + TypeScript / Vite client with PWA service worker and manifest.
- [x] Comprehensive 7-section Public Website with interactive live Calming Box Breathing demo.
- [x] 8-Step Guided Onboarding Wizard with privacy consent and emergency contact setup.
- [x] Personal Recovery Dashboard with real-time day counter, check-in prompts, and savings.
- [x] Emergency Craving SOS Hub: 4-4-4-4 Box Breathing visualizer, 5-4-3-2-1 Grounding, 5-minute Urge Surfing timer, and 1-tap pre-composed emergency SMS.
- [x] Full AI Companion conversational interface with mode switching and crisis alerts.
- [x] Administrative Control Dashboard with real-time platform KPIs and moderation actions.
- [x] Light and Dark Mode system with brand color tokens.

### Phase 4: Quality Assurance, Security Auditing & PWA (Completed)
- [x] Static code analysis and linting (`oxlint` 0 warnings, 0 errors).
- [x] Automated unit and integration test scripts (`test_backend.py`).
- [x] Performance optimization and bundle minimization (`vite build`).
- [x] PWA offline caching strategy and manifest validation.
- [x] Production deployment blueprints: Docker Compose, Nginx SSL reverse proxy, and systemd service scripts.

---

## 4. Engineering Principles & Guardrails
1. **Compassion over Punishment:** Relapses are logged as setbacks with trigger reflection; milestones and progress are never arbitrarily wiped out.
2. **Absolute Privacy:** User journals and private AI conversations are cryptographically protected and strictly blinded from platform administrators.
3. **Clinical Safety & Non-Replacement:** The AI and platform never diagnose, prescribe, or supervise medical detoxification; immediate crisis detection routes users to human emergency hotlines.
4. **Deployability:** Clean, real code without placeholder buttons or hardcoded mocks.
