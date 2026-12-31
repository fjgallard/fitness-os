# 0001. Adopt an Nx monorepo with Angular PWA, NestJS, and Firebase

**Date**: 2027-01-01
**Status**: In Progress

## Summary

Fitness OS will run as a client rendered, installable mobile web app built with Angular (using SCSS, Angular Material M3, and custom Matcha Sage Expressive primitives) backed by a NestJS server, organized together in an integrated Nx monorepo (one shared repository with clear domain and platform walls). All cloud services live under Firebase and Google Cloud: Firebase Hosting serves the Angular app, Cloud Run runs the NestJS server, Firestore and Cloud Storage hold meals and media, Firebase Auth handles invite gated sign in, and Gemini via Vertex AI handles meal estimation from text, photos, and voice. Keeping the whole cloud footprint on one platform cuts vendor sprawl, while requiring deliberate Firestore document design, server enforced invite claims, and clean service worker scoping so mobile PWA behavior stays reliable.

## Decision

**Chosen option**: Option 1: Nx monorepo with Angular PWA, NestJS on Cloud Run, and Firebase

Build Fitness OS in a pnpm managed integrated Nx monorepo (Node 22 LTS) containing a client rendered Angular PWA frontend (`apps/web`), a NestJS Express REST API backend (`apps/api`), and shared TypeScript and Zod contract libraries (`libs/`), deployed on Firebase Hosting and Cloud Run across separate `dev` and `prod` Firebase projects with Firestore, Cloud Storage, Firebase Auth, Firebase Cloud Messaging, Gemini Flash via Vertex AI, and Google Cloud observability (basis: `docs/scope/scope.md`, Manfred Steyer domain architecture, monolith first pattern).

**Implementation skills**: `firebase-basics` (`firebase`, `.gemini/config/plugins/firebase/skills/firebase_basics/`) · `firebase-firestore` (`firebase`, `.gemini/config/plugins/firebase/skills/firebase_firestore/`) · `firebase-auth-basics` (`firebase`, `.gemini/config/plugins/firebase/skills/firebase_auth_basics/`) · `firebase-hosting-basics` (`firebase`, `.gemini/config/plugins/firebase/skills/firebase_hosting_basics/`) · `firestore-rules-creation` (`firebase`, `.gemini/config/plugins/firebase/skills/firestore_rules_creation/`) · `modern-web-guidance` (`modern-web-guidance-plugin`, `.gemini/config/plugins/modern-web-guidance-plugin/skills/modern-web-guidance/`)

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Monorepo & runtime | Integrated Nx workspace (`pnpm`, single root `package.json`, Node 22 LTS) with `@nx/enforce-module-boundaries` | Enforces Manfred Steyer domain, layer, and platform walls (`domain:*`, `type:*`, `platform:*`) with native Nx caching and one dependency graph. |
| Language | TypeScript (strict mode) | Single language across Angular, NestJS, and shared validation schemas. |
| Frontend & PWA | Angular standalone CSR SPA (`dist/apps/web/browser`) with `@angular/service-worker` | Matches team fluency and delivers installable mobile web caching (`ngsw-config.json`, excluding `/api/**`) on iOS and Android without SSR overhead (basis: Angular Service Workers docs). |
| Styling & UI | SCSS with Angular Material M3 plus custom M3 Expressive primitives (`@angular/cdk`) | Uses Material 3 for accessible dialogs, sheets, and focus traps while custom Expressive primitives match the Matcha Sage Stitch shapes and spring motion (basis: Angular Material M3 Guide). |
| State management | NgRx SignalStore (`@ngrx/signals`) | Lightweight signal based domain stores tailored for Manfred Steyer feature libraries. |
| Backend API | NestJS (Express adapter, modular monolith, `/api` prefix, esbuild bundled for Cloud Run) | Structured TypeScript backend with global default deny `APP_GUARD` (`@Public()` on `/api/health`), `Cache-Control: private, no-store` on `/api/**`, and clean ESM/CJS packaging in Docker (`PORT=8080`, non root user). |
| Shared API contracts | Zod schemas (`nestjs-zod`) in `libs/shared/contracts` | One source of truth for NestJS request validation and Angular response types. |
| Database & live updates | Firebase Firestore (NestJS writes, read only modular `firebase/*` client listeners for Buddy Peek and pings, offline persistence off initially) | Keeps business rules authoritative on the server while giving buddies instant live updates via dedicated `buddySnapshots/{uid}` projection docs. |
| File storage | Firebase Cloud Storage (direct signed in client uploads for meal photos, voice audio, and avatars) | Keeps binary uploads off Cloud Run (avoiding Hosting's 60 second timeout and 32 MB body limit), guarded by `storage.rules` with MIME and size caps. |
| Auth & access | Firebase Auth (modular `firebase/*` JS SDK, `Authorization: Bearer <Firebase ID token>`) with NestJS Admin SDK guard and `invited: true` custom claim | Avoids Firebase Hosting stripping non `__session` cookies, keeps client Firestore auth in sync, and blocks uninvited accounts at both NestJS and Security Rules. |
| AI meal estimation | Google GenAI SDK (`@google/genai`) with Gemini Flash via Vertex AI (Cloud Run IAM/ADC, lazy imported on AI routes) | Handles text, photo, and voice audio in one structured JSON call with zero static API keys to rotate and lower cold start cost on non AI routes. |
| Push & scheduling | Firebase Cloud Messaging (FCM) Web Push on a dedicated service worker sub scope plus Cloud Scheduler (Google signed OIDC token guard) | Prevents service worker collision with `ngsw-worker.js`, supports iOS Add to Home Screen and Android PWA push, and runs periodic UTC sweeps for per user timezone reminders (basis: MDN Push API). |
| Hosting & routing | Firebase Hosting plus Cloud Run (`firebase.json` rewrites: `/api/**` to Cloud Run before `**` to `/index.html`) | Serves the Angular PWA on a global CDN and routes API traffic under one origin in one co located GCP region (basis: Cloud Run with Firebase Hosting docs). |
| Observability | Google Cloud Error Reporting (server logs plus `POST /api/client-errors` for scrubbed browser errors) plus Firebase Analytics | Captures backend and browser failures plus lightweight habit metrics without adding external vendor accounts. |
| Testing & CI/CD | Vitest (unit), Playwright (E2E), `@firebase/rules-unit-testing` (rules); GitHub Actions with Workload Identity Federation | Supports Beta workflow verification and lockstep deploys (`firestore.rules` and `storage.rules`, then Cloud Run, then Hosting). |
| Local development | `proxy.conf.json` (`/api` to NestJS) plus Firebase Emulator Suite (Auth, Firestore, Storage) and baseline default deny rules | Isolates local development from cloud data while keeping `/api` same origin locally. |

## Monorepo & architecture layout

The workspace follows Manfred Steyer's domain driven Nx layout enforced via `@nx/enforce-module-boundaries` using three tag axes: `domain:<name>`, `type:app | feature | ui | data | util | contract`, and `platform:web | node | universal`:

- `apps/web/`: Angular CSR PWA shell, routing, `proxy.conf.json`, Material 3 theme tokens (`styles/`), and `ngsw-config.json` (excluding `/api/**`).
- `apps/api/`: NestJS modular monolith with domain modules in `apps/api/src/modules/<domain>`, global Firebase Auth `APP_GUARD`, `/api/health`, esbuild production bundle, and multi stage Cloud Run `Dockerfile`.
- `libs/shared/contracts/` (`platform:universal`, `type:contract`): Zod schemas and inferred TypeScript DTOs shared by `apps/web` and `apps/api`.
- `libs/shared/util/` (`platform:universal`, `type:util`): Pure cross domain helpers (date keys, timezone math, macro arithmetic) usable by both Angular and NestJS.
- `libs/shared/ui/` (`platform:web`, `type:ui`): Reusable Matcha Sage Expressive primitives built on `@angular/cdk`, Angular Material M3, and SCSS.
- `libs/<domain>/` (`platform:web`): Per domain frontend libraries (`auth`, `onboarding`, `logging`, `habits`, `trends`, `gamification`, `buddies`, `notifications`) split into `feature`, `ui`, `data` (NgRx SignalStore), and `util` as each vertical slice lands.
- Root Firebase config: `firebase.json` (rewrite order and pinned Emulator ports), `.firebaserc` (`dev` and `prod` project aliases), and default deny `firestore.rules` and `storage.rules` (`allow read, write: if false;`) checked in from Feature 1.

Layer and platform dependency rules: `platform:web` never imports `platform:node` (keeping `firebase-admin` and `@google/genai` out of browser bundles); `platform:node` never imports `platform:web`; `feature` may import `ui`, `data`, `util`, and `shared`; `ui` stays presentational and imports only `util` and `shared`; `data` imports only `util` and `shared/contracts`; domains do not cross import internal folders directly.

Food database search providers (such as USDA FoodData Central or Open Food Facts) are intentionally deferred to Feature 7 (`food database search`).

## Consequences

**Positive**:
- One Google Cloud and Firebase IAM boundary covers hosting, API compute, database, auth, storage, push, Vertex AI, and observability with zero static AI API keys.
- One origin via Firebase Hosting rewrites to Cloud Run with `Authorization: Bearer` tokens and `Cache-Control: private, no-store` avoids CORS and cookie stripping traps.
- Server authoritative writes in NestJS keep streaks, Goldilocks evaluation, and invite claims secure while read only Firestore listeners keep Buddy Peek live.
- Nx domain, layer, and platform boundary tags plus shared Zod contracts prevent frontend and backend drift across Tracer Bullet slices.

**Negative / tradeoffs**:
- Firestore lacks native SQL joins and ad hoc aggregations, so NestJS must maintain atomic daily summary documents (computing 7 day and 30 day trends on read from at most 30 daily docs instead of cascading weekly/monthly rollups).
- Cloud Run scales to zero on low traffic, which introduces 2 to 6 second cold starts on idle requests unless mitigated with `--cpu-boost` and lazy `@google/genai` imports.
- Google Cloud Error Reporting has no native browser SDK, so Feature 15 must add a rate limited, PII scrubbed `POST /api/client-errors` endpoint; ad blockers can also drop Firebase Analytics events.
- iOS Safari Web Push (16.4+) works only after Add to Home Screen, requires a user tap to prompt, forbids silent pushes, and needs stale token cleanup.
- Cloud Run, Cloud Storage, and Vertex AI require the Firebase Blaze (pay as you go) billing plan on both `dev` and `prod` projects, and the chosen Firestore GCP region is immutable after creation.

**Neutral**:
- Developers need Java installed locally (or container tooling) to run the Firebase Emulator Suite for Auth, Firestore, and Storage; unemulated services (Vertex AI, FCM, Cloud Scheduler) use stubs locally and real integration checks against `dev`.
- Firestore and Storage Security Rules must be authored and audited (delegating to `firestore-rules-author`) whenever Feature 3 or Feature 8 opens client reads or uploads.
- Future cross cutting conventions from `angular-developer.md` will live in root `AGENTS.md` once added to the repo.

## Follow-up

- [ ] Choose the single co located GCP region for Firestore, Cloud Run, and Cloud Storage before creating the `dev` and `prod` Firebase projects (Firestore region cannot be changed later).
- [ ] Add `angular-developer.md` to the repository so `/audit` captures its Angular rules into root `AGENTS.md` (Feature 2).
- [ ] Run `/audit` right after scaffolding to record Nx, Angular, NestJS, NgRx SignalStore, and Firebase skill pointers in root `AGENTS.md`.
- [ ] Verify and install the chosen Agent Skills once network access is available (`npx skills add angular/skills -y`, `npx skills add nrwl/nx-skills -y`, `npx skills add nestjs/skills -y`, `npx skills add ngrx/signal-store-skills -y`, `npx skills add google-gemini/gemini-skills -y`).
- [ ] Connect the chosen optional MCP servers in your editor MCP settings: Angular CLI MCP (`npx -y @angular/cli mcp`), Nx MCP (`nx mcp`), and Firebase CLI MCP (`npx -y firebase-tools@latest mcp`).
- [ ] In Feature 3 (`data model`), design Firestore collections, atomic daily summary docs (7 day and 30 day trends computed on read), `buddySnapshots/{uid}` privacy projection docs, `invited: true` custom claim enforcement, and first owner/admin invite seeding.
- [ ] In Feature 4 (`design system & UI foundation`), draw the line between Angular Material M3 components and custom M3 Expressive primitives in `libs/shared/ui`.
- [ ] In Feature 7 (`food database search`), decide the external food nutrition search provider.
- [ ] In Feature 8 (`AI meal estimation`), define direct Cloud Storage upload rules, iOS (`audio/mp4`) vs Android (`audio/webm`) voice handling, size limits, and media retention.
- [ ] In Feature 14 (`push reminders & buddy notifications`), define the dedicated FCM service worker sub scope, OIDC verified Cloud Scheduler UTC sweep for user timezones, and iOS Add to Home Screen fallback UX.

## Rationale

Reasoning, options considered, and references: see [rationale.md](rationale.md).
