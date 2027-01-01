# Fitness OS

## Stack

- **Workspace**: Integrated Nx 24 monorepo, pnpm 10, Node 22 LTS, TypeScript 6 (`strict: true`)
- **Cloud & Auth**: Firebase (Hosting, Auth with `invited: true` claim, Firestore, Cloud Storage, FCM), Cloud Run, Vertex AI (Gemini Flash via `@google/genai`)
- **Tooling**: ESLint (`@nx/enforce-module-boundaries`, `angular-eslint`, `typescript-eslint`), Prettier, Vitest; GitHub Actions CI on push (Nx affected lint, typecheck, test); no commit hooks; testing gate is typecheck and manual `/check verify`

## Build approach

Tracer Bullet (vertical slices, each feature built end to end through every layer, working).

## Commands

```bash
pnpm install
pnpm dev:web          # Angular dev server (starts api:serve and proxies /api)
pnpm dev:api          # NestJS API dev server
pnpm build            # nx run-many -t build
pnpm lint             # nx run-many -t lint
pnpm test             # nx run-many -t test
```

## Git

- integration: on
- branch prefix: feat/
- commit: per-milestone

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title/index.md`.

## Rules

- **Domain Driven Design & Nx boundaries**: Organize around bounded contexts (`domain:*`, `type:app|feature|ui|data|util|contract`, `platform:web|node|universal`) enforced by `@nx/enforce-module-boundaries`. Keep `platform:web` free of `platform:node`; reference other aggregates by ID only; use ubiquitous language, immutable value objects, domain events, repository interfaces, thin application services, and anti corruption layers for external APIs.
- **Strict TypeScript & named exports**: Avoid `any` everywhere. Use named exports only (no default exports).
- **Readability & flat control flow**: Optimize for the next reader with descriptive names (`is`/`has`/`can`/`should` for booleans, verbs for functions). No nested `if` statements or nested loops in TypeScript (use early returns and array helpers). Always use `{}` braces on `if` blocks.
- **Comments & JSDoc**: Give every function, method, constructor, and class member a multi line JSDoc (`/**` on its own line, never one line) separated by blank lines. Add short comments explaining why non trivial logic exists.
- **Errors & startup env**: Use one shared API error shape with a NestJS exception filter; validate environment variables at startup with Zod.
- **Accessibility & commits**: Meet WCAG AA on all UI (semantic HTML, ARIA state attributes, reduced motion). Use Conventional Commits (`feat`, `fix`, `chore`).
- **Pushback & reversibility**: Challenge suboptimal plans or architectural drift early, and pause for confirmation before irreversible actions (deletions, schema migrations, core refactors).

## Agent skills

- [nx-workspace](.github/skills/nx-workspace/): `nrwl/nx`, Nx workspace graph, project inspection, and task configuration
- [nx-generate](.github/skills/nx-generate/): `nrwl/nx`, generating Nx apps, libraries, and components with correct boundary tags
- [nx-run-tasks](.github/skills/nx-run-tasks/): `nrwl/nx`, running and caching Nx build, lint, and test targets
- [link-workspace-packages](.github/skills/link-workspace-packages/): `nrwl/nx`, linking internal workspace libraries cleanly

MCP servers: nx-mcp (connected), firebase (connected), playwright (connected), chrome-devtools-mcp (connected), gemini-api-docs (connected)

## Context files

- [apps/web/AGENTS.md](apps/web/AGENTS.md) (Angular 22 CSR PWA frontend, Signals, Material M3, NgRx SignalStore)
- [apps/api/AGENTS.md](apps/api/AGENTS.md) (NestJS 12 modular monolith API, Firebase Admin, Vertex AI Gemini)
- [libs/shared/contracts/AGENTS.md](libs/shared/contracts/AGENTS.md) (Shared Zod schemas and inferred DTOs across web and api)
- [libs/shared/ui/AGENTS.md](libs/shared/ui/AGENTS.md) (Reusable Matcha Sage Expressive UI primitives on Angular CDK and Material M3)
- [libs/shared/util/AGENTS.md](libs/shared/util/AGENTS.md) (Pure universal domain helpers for dates, timezones, and macros)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
