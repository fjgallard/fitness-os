# 0001. Rationale: Nx monorepo with Angular PWA, NestJS, and Firebase

## Context

> ⚠️ Premise note: Choosing Firestore (a document database) for a nutrition and social tracker introduces a known modeling tradeoff. Fitness OS relies on relational links (users, daily meal logs, 7 day and 30 day macro trends, streaks, and buddy circles) where a relational database like Postgres handles joins and aggregations natively. Firestore still works cleanly at small friend circle scale if Feature 3 (`data model`) writes explicit daily summary documents atomically from NestJS (computing 7 day and 30 day averages on read from at most 30 daily docs) and exposes Buddy Peek only through dedicated `buddySnapshots/{uid}` projection documents so private user fields never leak.

Fitness OS is a greenfield, installable mobile web app built for you and a small invite only circle of friends (`docs/scope/scope.md`). It combines fast daily calorie and macro logging, multimodal AI meal estimation (text, photo, and voice), gamification (Goldilocks zones, streaks, and shields across user timezones), weekly trends, and a live Buddy Circle with assist pings, reaction stamps, and web push notifications.

The project follows a Tracer Bullet delivery approach (thin vertical slices through every layer) at Beta workflow rigor. The codebase starts empty with zero source files, and visual design is anchored in the Matcha Sage Expressive screens in Google Stitch. You also bring strong fluency in Angular, SCSS, Material 3, NestJS, and Manfred Steyer's Nx domain architecture.

Without settling the foundational stack, repo layout, auth transport, and service worker boundaries first, every later slice risks inconsistent module walls, ad hoc cloud accounts, and production surprises on Firebase Hosting and Cloud Run.

## Options considered

### Option 1: Nx monorepo with Angular PWA, NestJS on Cloud Run, and Firebase

An integrated Nx monorepo pairing a client rendered Angular standalone PWA (SCSS, Angular Material M3, custom Expressive primitives, and NgRx SignalStore) with a NestJS Express modular monolith API, deployed under one domain via Firebase Hosting rewrites to Cloud Run, backed by Firestore, Cloud Storage, Firebase Auth, FCM Web Push, Gemini Flash via Vertex AI, and Google Cloud observability.

**Pros**:
- Matches your Angular, NestJS, and Manfred Steyer Nx architecture fluency from day one.
- Consolidates hosting, compute, database, auth, storage, push, Vertex AI, and observability under one Google Cloud and Firebase IAM boundary.
- Native read only Firestore listeners power live Buddy Peek and pings without building a custom WebSocket server.

**Cons**:
- Firestore requires atomic daily summary documents and dedicated buddy projection docs for safe, fast nutrition and social queries.
- Cloud Run scale to zero introduces 2 to 6 second cold starts on idle API calls unless mitigated with `--cpu-boost` and lazy AI SDK imports.
- Two apps (`apps/web` and `apps/api`) in Nx carry more initial scaffold and Docker packaging setup than a single meta framework.

### Option 2: Nx monorepo with Angular PWA, NestJS on Cloud Run, and Supabase

The same Angular PWA and NestJS Nx monorepo on Firebase Hosting and Cloud Run, but using Supabase Postgres (with Drizzle or Prisma), Supabase Auth, Supabase Realtime, and Supabase Storage for data and identity.

**Pros**:
- Relational Postgres makes weekly macro averages, staple meal counts, and relational buddy queries straightforward with SQL.
- Supabase Realtime and Storage cover live buddy updates and meal photos out of the box.

**Cons**:
- Splits infrastructure across two cloud platforms (Firebase and Google Cloud for hosting, Cloud Run, push, and Gemini; Supabase for DB, auth, and storage).
- Free tier Supabase projects pause after inactivity, adding operational friction for a small friend circle app.

### Option 3: Unified Next.js App Router on Vercel with Supabase

A single Next.js TypeScript fullstack PWA deployed on Vercel using Tailwind CSS and shadcn/ui, backed by Supabase Postgres, Supabase Auth, Supabase Realtime, Vercel AI SDK, and direct Web Push.

**Pros**:
- Fastest initial scaffold with one deployable unit and zero monorepo setup.
- Relational Postgres plus Vercel preview deploys fit vertical slice iteration smoothly.

**Cons**:
- Discards your deep Angular, SCSS, Material 3, and NestJS experience.
- Requires stitching separate providers for hosting (Vercel), data and auth (Supabase), AI, push, and observability.

## Rationale

Option 1 is the right fit because team fluency and operational simplicity beat theoretical stack purity for a small friend circle product (basis: monolith first pattern, `docs/scope/scope.md`). You already work comfortably with Angular, NestJS, SCSS, Material 3, and Manfred Steyer's Nx architecture, so adopting Next.js (Option 3) would trade real velocity for unfamiliar tooling without unlocking any capability Angular and NestJS lack.

Between Option 1 (Firebase) and Option 2 (Supabase), Option 2 gives cleaner SQL aggregations in Postgres, and you should keep that tradeoff in mind. However, because Hosting, Cloud Run, Gemini Flash via Vertex AI (`@google/genai`), FCM Web Push, and Cloud Scheduler already live in Google Cloud and Firebase, keeping Firestore, Cloud Storage, Firebase Auth, and Cloud Error Reporting on the same platform removes cross vendor auth glue, static API keys, extra billing dashboards, and free tier database pausing (basis: Cloud Run with Firebase Hosting docs, Angular Service Workers docs).

Three deliberate guardrails make Option 1 safe over day 180 and beyond:
1. **Server authoritative writes with read only live listeners**: NestJS owns all mutations, invite claim checks, streak math, and atomic daily summary documents via shared Zod contracts (`Authorization: Bearer` ID tokens, `Cache-Control: private, no-store`), while Angular opens read only Firestore listeners only on dedicated `buddySnapshots/{uid}` projection docs. This prevents business rule split and field level data leaks.
2. **Modular monolith inside an integrated Nx workspace**: Keeping NestJS modules inside `apps/api/src/modules/<domain>` avoids premature library sprawl while `@nx/enforce-module-boundaries` (`domain:*`, `type:*`, `platform:*`) keeps Angular domains cleanly separated and prevents server packages from leaking into browser bundles (basis: Manfred Steyer domain architecture).
3. **Classic Firebase Hosting over App Hosting**: Because Fitness OS is a client rendered, auth walled PWA with no public SEO pages, classic Firebase Hosting rewrites to Cloud Run give full control over `/api/**` routing and static asset caching without SSR complexity (basis: Cloud Run with Firebase Hosting docs).

## References

**Project sources**:
- `docs/scope/scope.md`: product scope, Tracer Bullet build approach, Beta workflow tier, and planned slices 1 to 6.
- Installed Firebase plugin skills (`firebase-basics`, `firebase-firestore`, `firebase-auth-basics`, `firebase-hosting-basics`, `firestore-rules-creation`).

**Practices & standards**:
- Modular monolith first pattern for small teams.
- Manfred Steyer domain and layer architecture (`feature`, `ui`, `data`, `util`) with Nx module boundary enforcement (`@nx/enforce-module-boundaries`).
- Shared Zod schema contracts (`nestjs-zod`) across frontend and backend in an integrated TypeScript monorepo.
- Server authoritative mutations with read only client projection listeners for live social presence.
- Firebase Cloud Messaging Web Push (isolated sub scope) and OIDC authenticated Cloud Scheduler for timezone sweeps.
- Google GenAI SDK (`@google/genai`) via Vertex AI IAM/ADC with structured JSON multimodal output.

**Links**:
- Angular Service Workers: https://angular.dev/ecosystem/service-workers
- Angular Material M3 Guide: https://material.angular.io/guide/material-3
- Cloud Run with Firebase Hosting: https://firebase.google.com/docs/hosting/cloud-run
- MDN Push API: https://developer.mozilla.org/en-US/docs/Web/API/Push_API
- Next.js Docs: https://nextjs.org/docs
- Supabase Docs: https://supabase.com/docs
