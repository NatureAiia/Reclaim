# RECLAIM — Privacy Charter & Data Governance

## 1. Core Privacy Philosophy
Recovery requires psychological safety. Users dealing with addiction and compulsive behaviours must have absolute confidence that their vulnerabilities, relapse disclosures, and intimate thoughts remain their sovereign property.

**Our Core Privacy Mandate:**
- **No Monetization of Health Data:** We never sell, lease, or broker user recovery data or behavioural analytics to third-party advertisers, data brokers, or insurers.
- **Data Minimization:** We collect only what is strictly necessary to calculate sobriety metrics, track habits, and deliver crisis support.
- **User Ownership & Sovereignty:** Users maintain complete control to export their complete recovery portfolio or permanently delete their account at any time.

---

## 2. Personal Data Categorization & Handling

| Data Category | Purpose | Storage & Retention | Access Boundaries |
| :--- | :--- | :--- | :--- |
| **Authentication Data** (Email, Salted Hash) | Identity & authentication | Encrypted database table (`users`) | Auth service only |
| **Recovery Profile** (Addiction category, sobriety date, savings goals) | Dashboard calculations & milestones | Relational DB linked to user ID | User & strictly blinded aggregate stats |
| **Daily Check-Ins & Cravings** (Mood, stress, sleep, trigger logs) | Personal trend visualization & self-reflection | Relational DB (`checkins`, `cravings`) | User only |
| **Private Recovery Journals** (Narratives, reflections, tags) | Therapeutic personal writing | Encrypted DB (`journals`) | User only. Blinded from administrators. |
| **Community Posts** (Forum questions, reflections) | Peer support | Public within authenticated app (`posts`) | Pseudonymous handle; no PII |
| **AI Companion Conversations** | Guided reflection, craving support | DB table (`ai_messages`) | User only. Context injection is opt-in. |

---

## 3. Privacy Rights & User Controls

1. **Right of Access & Portability:**
   - Users can trigger a 1-click full JSON export containing all check-ins, journal entries, goals, habit completions, and milestone history via `/api/v1/auth/export`.
2. **Right to Erasure (Permanent Account Deletion):**
   - Users can permanently delete their account via `/api/v1/auth/account`. This cascades deletions across all child records (`checkins`, `journals`, `cravings`, `goals`, `ai_messages`, `sessions`) without residual recovery backups.
3. **Opt-In AI Context Controls:**
   - Private journals are never automatically injected into AI prompts without explicit user initiation per interaction.
4. **Anonymous Community Representation:**
   - Community interactions default to anonymized member handles (e.g., `Member #102` or chosen non-identifying pseudonym). Emails and real names are never exposed on forum boards.

---

## 4. Regulatory Alignment
RECLAIM adheres to principles of GDPR (General Data Protection Regulation) Article 9 regarding Special Category Health Data, and HIPAA privacy recommendations regarding the segregation of personal health identifiers (PHI).
