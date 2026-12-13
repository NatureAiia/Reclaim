# RECLAIM — Cybersecurity & Data Protection Policy

## 1. Threat Model & Security Posture
Because RECLAIM handles sensitive, stigma-bearing behavioural health information, security is engineered as a zero-trust, defense-in-depth model.

### Key Threats Mitigated:
1. **Unauthorized Access to Private Disclosures:** Exposure of private journals or AI reflections to unauthorized third parties or administrators.
2. **Account Enumeration & Credential Attacks:** Brute force or dictionary attacks against user email logins.
3. **Session Hijacking & Token Replay:** Compromised access tokens over untrusted networks.
4. **Data Exfiltration via Administrative Interfaces:** Insider threats or compromised admin credentials attempting to extract bulk user histories.
5. **Cross-Site Scripting (XSS) & Injection:** Injected malicious scripts via community posts or user check-in notes.

---

## 2. Authentication & Credential Security
- **Password Hashing:** Passwords are hashed using salted cryptographic hash algorithms (`bcrypt` with work factor 12). Plaintext passwords are never logged, cached, or persisted.
- **Session Tokens:** Cryptographically random 64-character hex tokens generated via Python `secrets.token_hex(32)`.
- **Token Invalidation:** Users can invalidate single sessions or execute a "Log out of all devices" command to terminate all active database sessions immediately.
- **Account Lockout & Rate Limiting:** Consecutive failed login attempts trigger progressive delays and temporary lockout to mitigate credential stuffing.

---

## 3. Server-Side Authorization & Role-Based Access Control (RBAC)
- All endpoints verify caller identity via `get_current_user` dependencies.
- **Role Hierarchy:**
  - `user`: Access restricted exclusively to records where `user_id == current_user.id`.
  - `moderator`: Access granted to community post queues and user reports; strictly zero access to user journals or AI chats.
  - `admin`: Platform telemetry, provider verification, and system settings; strictly zero access to personal journals or raw private AI conversations.
- **Object-Level Authorization:** No user can view, edit, or delete a check-in, craving record, goal, journal entry, or trusted contact belonging to another user.

---

## 4. Administrative Privacy Isolation (Zero-Knowledge Admin)
To prevent internal abuse or legal discovery exposure:
1. User journal contents (`journals.content`) are private to the author. Administrative API endpoints and SQL views omit journal content by default.
2. AI conversation messages (`ai_messages.content`) are private. Admin endpoints only display aggregated counts or triggered safety event flags, never raw user chat transcripts.

---

## 5. Network & Transport Security
- **HTTPS Enforcement:** Production deployments require TLS 1.3 encryption with automatic HTTP-to-HTTPS redirection via Nginx.
- **Security Headers:**
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **CORS Configuration:** Explicit allowed origins, disallowing wildcard (`*`) origins when credentials/authorization headers are exchanged.

---

## 6. Vulnerability Reporting
For responsible security disclosures, contact security@reclaim-recovery.internal. Verified disclosures will be addressed within 24 hours.
