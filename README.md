# RECLAIM — Complete Digital Recovery & Life-Rebuilding Ecosystem

> **Your journey. Your recovery. Your life.**  
> **Developed by:** ZENITH FLOW Systems t/a Confluence Systems Pvt Ltd  
> *A serious, private, AI-assisted recovery ecosystem and institutional intervention platform designed to help people confront addiction, interrupt harmful cycles, access verified support, and rebuild their lives.*

---

## Institutional Vision & Philosophy

RECLAIM is not another wellness app, habit counter, or chatbot designed merely for subscriptions. It is an institutional intervention and life-rebuilding platform built under **ZENITH FLOW Systems t/a Confluence Systems Pvt Ltd**. We believe no individual, family, workplace, or community should have to face the devastating impact of addiction alone.

The system is engineered around the principle that:
- Addiction must be approached with compassion, dignity, and absolute non-judgment.
- Relapse is not failure — it is biological data pointing to an unaddressed vulnerability. Progress is never erased.
- Families and workplaces need structured, confidential support without surveillance.
- Essential safety resources must never be locked behind paywalls.
- Verified human care is always accessible in acute moments.

---

## Architecture & Technology Stack

- **Frontend:** React 19 + TypeScript, Vite, Lucide React icons, mobile-first responsive layout with calming therapeutic aesthetics (Midnight Navy, Recovery Teal, Soft Aqua, Cloud White).
- **Backend API:** FastAPI (Python), Uvicorn, Pydantic v2 data validation, relational database engine (PostgreSQL support + SQLite zero-config local engine) with automatic migrations (17+ tables).
- **PWA Capabilities:** Progressive Web App manifest (`manifest.webmanifest`), offline service worker (`sw.js`), and responsive mobile-first views.
- **Security & Privacy:** Salted cryptographic password hashing (`hashlib.scrypt`), bearer session digests, origin validation, account-scoped data isolation, full JSON export, irreversible account deletion, and strict zero-knowledge admin blinding for private user journals.
- **Automated Verification:** 39/39 passing integration tests (`test_backend.py`), 0 lint warnings (`oxlint`), clean Vite production build.

---

## The RECLAIM Action & Recovery Framework (6 Pillars)

1. **RECOGNISE:** 6-Question Self-Assessment & Trigger Mapping tool + Relapse Warning Signs Registry with immediate action plans.
2. **INTERRUPT:** 1-Tap accessible Craving SOS Hub with synchronized Box Breathing (4-4-4-4), 5-4-3-2-1 Sensory Grounding, and Alan Marlatt Urge Surfing timer.
3. **CONNECT:** Trusted Support Circle with consent management and 1-tap SMS/call dispatch + Verified Global & Regional Professional Directory with keyword search, category, and location filtering.
4. **RECOVER:** Structured Recovery Plans builder with weekly action milestones and interactive step completion tracking.
5. **REBUILD:** 5 Life Rebuilding Arenas: Health & Sleep, Relationships & Boundaries, Financial Dignity, Career & Skills, Personal Purpose.
6. **SUSTAIN:** Compassionate setback reflection workflow and milestone celebrations.

---

## Ecosystem Modules

### 1. Dedicated Craving Tracker & Pattern Analytics
- High-resolution craving logging (`/api/v1/cravings`): Category, intensity slider (0-10), duration, trigger, location, emotion, coping strategy, outcome, notes.
- Pattern analytics engine (`/api/v1/cravings/analytics`): Total events, average intensity, top triggers CSS bar chart, top coping strategies, and time distribution.

### 2. RECLAIM Families Module
- 8 Evidence-based clinical educational guides (Understanding Addiction, Helping Without Enabling, Setting Healthy Boundaries, Communication Strategies, Crisis Guidance, Self-Care for Families, Responding to Relapse, Sustaining Long-Term Recovery).
- Interactive Family Communication & Boundary Plan Builder (`/api/v1/family/plan`).
- Strict Privacy Guarantee: Zero surveillance of loved ones' recovery journals or conversations.

### 3. RECLAIM Workplace Module
- 6 Comprehensive Workplace Education Modules (Understanding Addiction, Manager Training, Workplace Stress, EAPs, Return to Work, Recovery Culture) with audience filtering (All, Employees, Managers, Leadership).
- Zero-Surveillance Guarantee: No employee usage or recovery status is ever disclosed to employers.

### 4. AI Recovery Companion & Safety Architecture
- 6 Contextual recovery modes: Craving Support, Daily Companion, Recovery Coach, Journal Companion, Learning Companion, Relapse Support.
- Deterministic Level-4 Crisis Safety Gate with immediate hotline interception (988, SAMHSA, Friendship Bench Zimbabwe, Parirenyatwa Psychiatric Unit).

---

## Ecosystem Modules

### 1. Public-Facing Website (15+ Sections & Pages)
- **Hero & Philosophy:** Highlighting compassion, agency, and non-judgmental recovery.
- **Interactive Calming Demo:** Live 16-second Box Breathing (4-4-4-4) visualizer and 5-4-3-2-1 Sensory Grounding sequence embedded directly on the homepage for immediate visitor relief.
- **The 6 Recovery Pillars:** Recovery, Mind, Connection, Education, Purpose, Support.
- **Verified Support Provider Directory:** Global and regional helplines (988, SAMHSA, Crisis Text Line, FRANK UK, Samaritans, Friendship Bench Zimbabwe, Parirenyatwa Hospital Annex, SMART Recovery, AA).
- **Privacy & Safety Charter:** Comprehensive transparency regarding data protection, emergency escalation, and non-replacement of clinical care.
- **Public Contact Form:** Real-time inquiry handling and support messaging.

### 2. Guided 8-Step Onboarding Workflow
- Step 1: Welcome & non-judgmental ethos.
- Step 2: Multi-selection addiction categorization (Alcohol, Drugs, Nicotine, Gambling, Compulsive Sexual Behavior, Social Media, Gaming, Custom).
- Step 3: Personalized recovery goal setting (Abstinence, Harm Reduction, Medical Consultation).
- Step 4: Baseline sobriety start date.
- Step 5: Daily financial cost & reclaimed hours baseline configuration.
- Step 6: Personal "Why I Reclaim" core motivational anchor.
- Step 7: Trusted emergency support contact & note.
- Step 8: Privacy consent charter & medical disclaimer agreement.

### 3. Personal Recovery Dashboard & Daily Check-In
- Real-time consecutive recovery day counter and upcoming milestone progression.
- Daily check-in tracking: Mood (1-5), Craving (0-10), Stress (0-10), Sleep (0-10), triggers, and private emotional notes.
- Financial savings ticker (`days_sober * daily_cost`) and reclaimed hours tracker.
- Historical check-in calendar and visual trend indicators.

### 4. Craving SOS – Emergency Recovery Hub
- **Animated Box Breathing Visualizer:** Synchronized 4-second phases (*Inhale, Hold, Exhale, Hold*).
- **5-4-3-2-1 Sensory Grounding Tool:** Interactive checklist with tactile completion steps.
- **5-Minute Urge Surfing Timer:** Step-by-step guidance on riding the neurochemical craving wave without acting on it.
- **1-Tap Pre-Composed Emergency SMS:** Instant distress notification to chosen trusted contact.
- **Direct Emergency Call Links:** Instant dialers to verified 24/7 hotlines.

### 5. 24/7 AI Recovery Companion
- **6 Operating Modes:**
  1. *Craving Support:* Urge surfing, delay-and-reflect techniques, grounding.
  2. *Daily Companion:* Warm listening, empathy, celebrating micro-victories.
  3. *Recovery Coach:* CBT cognitive reframing, habit replacement loops.
  4. *Journal Companion:* Guided therapeutic prompts and emotional processing.
  5. *Learning Companion:* Neurobiology of dopamine, habit loops, and neuroplasticity.
  6. *Setback Support:* Shame neutralization, trigger post-mortem, and safe recovery restarts.
- **Clinical Safety Gatekeeper:** Deterministic interception of self-harm, medical detox, or overdose cues with immediate emergency routing.

### 6. Private Recovery Journal
- Private journal entries with mood tags (Gratitude, Reflection, Craving analysis, Setback learning).
- Keyword search and calendar view.
- Strictly blinded from administrative viewing to ensure complete psychological safety.

### 7. Life Rebuilding: Goals, Habits & Purpose
- Habit streak tracker for daily foundational routines (Mindfulness, Exercise, Hydration, Recovery reading).
- Category-based life goals (Health, Relationships, Career, Education, Personal Growth, Financial).
- Core "Why I Reclaim" personal vision statement anchor.

### 8. Evidence-Based Learning Centre
- 10 structured psychoeducation modules covering addiction neuroscience, CBT distortions, craving physiology, urge surfing, boundaries, sleep hygiene, and long-term purpose.
- Interactive lesson completion and progress tracking.

### 9. Anonymous Peer Community
- Pseudonymous recovery discussions with threaded comments and strength reactions.
- Community safety reporting mechanism.

### 10. Admin Platform & Moderation Dashboard
- Real-time platform KPI metrics (active members, check-ins, posts, habits).
- Community moderation queue for reported posts (review, dismiss, delete).
- Member account status administration (Active, Suspended, Under Review).
- Immutable administrative audit logs.

---

## Documentation Suite

The complete engineering, security, and operational documentation is located in the root repository:
- [PROJECT_PLAN.md](file:///c:/Users/USER%202/Reclaim/PROJECT_PLAN.md): Scope, milestones, WBS, and roadmap.
- [ARCHITECTURE.md](file:///c:/Users/USER%202/Reclaim/ARCHITECTURE.md): System architecture, diagrams, component interfaces, and database schemas.
- [SECURITY.md](file:///c:/Users/USER%202/Reclaim/SECURITY.md): Threat model, authentication, authorization, and administrative blinding.
- [PRIVACY.md](file:///c:/Users/USER%202/Reclaim/PRIVACY.md): GDPR data governance, privacy rights, and zero-knowledge principles.
- [AI_SAFETY.md](file:///c:/Users/USER%202/Reclaim/AI_SAFETY.md): 4-tier risk classification, medical non-replacement, and safety benchmarks.
- [DEPLOYMENT.md](file:///c:/Users/USER%202/Reclaim/DEPLOYMENT.md): Production deployment with Docker Compose, Nginx SSL, and environment variables.
- [TESTING.md](file:///c:/Users/USER%202/Reclaim/TESTING.md): Quality assurance strategy, unit testing, and AI crisis benchmarks.
- [CHANGELOG.md](file:///c:/Users/USER%202/Reclaim/CHANGELOG.md): Historical versions and changes.
- [DEVELOPMENT_STATUS.md](file:///c:/Users/USER%202/Reclaim/DEVELOPMENT_STATUS.md): Complete feature checklist and verification status.

---

## Local Development Execution

### 1. Backend (FastAPI)
```bash
python -m uvicorn backend:app --host 127.0.0.1 --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Swagger Interactive Documentation: `http://127.0.0.1:8000/docs`

### 2. Frontend (React + Vite)
```bash
npm run dev
```
- Web Application: `http://127.0.0.1:5173`

### 3. Verification Commands
```bash
# Code quality and linting (0 warnings, 0 errors)
npm run lint

# Production bundle compilation
npm run build

# Backend verification test suite
python test_backend.py
```
