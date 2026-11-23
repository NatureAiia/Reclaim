# RECLAIM — Changelog

All notable changes to the RECLAIM platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.1.0] - 2026-11-23

### Added
- Comprehensive architectural blueprints: `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `SECURITY.md`, `PRIVACY.md`, `AI_SAFETY.md`, `DEPLOYMENT.md`, `TESTING.md`, `DEVELOPMENT_STATUS.md`.
- Automated backend verification script covering authentication, data isolation, check-ins, journals, cravings, SOS, community, AI safety, and admin moderation.
- Enhanced 10-module Evidence-Based Psychoeducation Learning Centre with interactive lesson tracking.
- Interactive Calming Box Breathing (4-4-4-4) and 5-4-3-2-1 Sensory Grounding demo embedded directly in the public homepage.
- PWA manifest and caching service worker (`manifest.webmanifest`, `sw.js`).
- Verified Support Provider Directory with local and international hotlines (988, SAMHSA, Crisis Text Line, FRANK, Friendship Bench Zimbabwe, Parirenyatwa).

### Changed
- Refined frontend Oxlint configuration and codebase to achieve 0 warnings and 0 errors across all source files.
- Optimized Vite production build output to sub-3.3 second compilation.
- Hardened Administrative interfaces to strictly blind administrators from personal user journals and raw AI conversations.

### Security
- Password hashing using salted bcrypt algorithms.
- Session invalidation endpoint ("Log out all sessions").
- Strict object-level server-side authorization across all user endpoints.
- Structured AI safety classification gatekeeper for deterministic interception of self-harm, medical detox, and emergency signals.
