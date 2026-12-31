# Verify: stack & architecture · spec 0001 · updated 2027-01-01
_Steps derived from spec 0001 stack decision and Feature 1 Done when. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual
- [ ] Run `pnpm dev:web` (starts `api:serve` and proxies `/api`) and open `http://localhost:4200` → Fitness OS shell renders with today's local date key and `API ready (fitnessos-api)` inside `[role="status"]` → Done when (boots locally)
- [ ] Inspect `/api/health` response headers in DevTools or curl → returns HTTP 200 with `{ status: "ok", service: "fitnessos-api", timestamp }` and `Cache-Control: private, no-store` → Spec 0001 Hosting cache safety
- [ ] Request any non public route such as `GET /api/unknown` without auth → returns HTTP 401 from global `DefaultAuthGuard` → Spec 0001 default deny guard

## Commands
- [ ] `pnpm build` → `web:build:production` emits `dist/apps/web/browser/ngsw-worker.js` and `manifest.webmanifest`, and `api:build` emits `dist/apps/api/main.js` and `dist/apps/api/package.json` → Done when (passes build)
- [ ] `pnpm lint` → all 5 projects (`web`, `api`, `shared-contracts`, `shared-util`, `shared-ui`) pass `@nx/enforce-module-boundaries` (`domain:*`, `type:*`, `platform:*`) → Spec 0001 Nx boundary enforcement
- [ ] `pnpm test` → `web:test` Vitest suite passes → Done when (passes build & checks)

## Acceptance-criteria coverage
- Done when (stack recorded + scaffold boots locally and passes build) covered by all UI / manual and Commands steps above.
