# API (`apps/api`)

## Overview

NestJS 12 modular monolith REST API (Express adapter, `/api` prefix, tags `domain:api`, `type:app`, `platform:node`) deployed to Cloud Run via a multi stage `Dockerfile` (`PORT=8080`, non root user). Owns authoritative Firestore writes, Firebase Auth verification, and Vertex AI Gemini calls. Inherits all rules from root [AGENTS.md](../../AGENTS.md).

## Key files

| File | Owns |
|---|---|
| `apps/api/project.json` | Nx build, serve, and prune targets |
| `apps/api/Dockerfile` | Multi stage Cloud Run container build |
| `apps/api/webpack.config.js` | Production server bundle configuration |
| `apps/api/src/main.ts` | NestJS bootstrap, `/api` prefix, and middleware setup |

## Commands

```bash
pnpm nx serve api     # Local NestJS dev server
pnpm nx build api     # Production server build
pnpm nx lint api      # ESLint checks
pnpm nx test api      # Vitest unit tests
```

## Conventions

- **Domain modules**: Organize backend domains under `apps/api/src/modules/<domain>` following Domain Driven Design boundaries.
- **Auth & caching**: Enforce a global default deny Firebase Auth `APP_GUARD` (requiring the `invited: true` custom claim; mark `/api/health` with `@Public()`) and send `Cache-Control: private, no-store` on `/api/**`.
- **Validation & errors**: Validate request DTOs with shared Zod schemas from `@fitnessos/shared/contracts` via `nestjs-zod`, validate environment variables at startup with Zod, and format all failures through a consistent NestJS exception filter.
- **Cold start discipline**: Lazy import `@google/genai` only on AI routes so non AI requests stay fast on Cloud Run.

## Agent skills

- [gemini-api-dev](../../.agents/skills/gemini-api-dev/): `google-gemini/gemini-skills`, `@google/genai` SDK multimodal, structured JSON, and Vertex AI patterns
- [gemini-api-cli](../../.agents/skills/gemini-api-cli/): `google-gemini/gemini-skills`, CLI calls for testing Gemini media and transcription

## Related specs

- [0001 Stack & architecture](../../docs/specs/0001-stack-and-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
