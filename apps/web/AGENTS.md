# Web (`apps/web`)

## Overview

Client rendered Angular 22 standalone PWA shell (`fos` prefix, tags `domain:shell`, `type:app`, `platform:web`) styled with SCSS, Angular Material M3, and custom Matcha Sage Expressive primitives. Uses `@ngrx/signals` for domain state and `@angular/service-worker` (`ngsw-config.json`, excluding `/api/**`). Inherits all rules from root [AGENTS.md](../../AGENTS.md).

## Key files

| File | Owns |
|---|---|
| `apps/web/project.json` | Nx build, serve, test, and budget configuration |
| `apps/web/proxy.conf.json` | Local `/api` proxy to the NestJS dev server |
| `apps/web/ngsw-config.json` | PWA service worker caching rules (excludes `/api/**`) |
| `apps/web/src/main.ts` | Angular browser bootstrap entry point |
| `apps/web/src/styles.scss` | Global Material M3 theme tokens and SCSS base styles |

## Commands

```bash
pnpm nx serve web     # Starts web dev server (depends on api:serve)
pnpm nx build web     # Production browser bundle to dist/apps/web/browser
pnpm nx test web      # Vitest unit tests via @angular/build:unit-test
pnpm nx lint web      # ESLint + angular-eslint checks
```

## Conventions

- **Modern Angular Signals only**: Strictly standalone components with `ChangeDetectionStrategy.OnPush`, Signals (`input()`, `input.required()`, `model()`, `computed()`, `effect()`, `output()`), and `inject()` DI only. Never use `@Input()`, `@Output()`, `EventEmitter`, `ngOnChanges`, `ngOnInit` for property setup, or `ChangeDetectorRef`.
- **Flat modern templates**: Use `@if`, `@for`, and `@switch` only; never import `CommonModule`, `NgIf`, or `NgFor`. Avoid nested `@if` or `@for` blocks by extracting sub components or `computed()` signals.
- **Data fetching**: Use `resource()` or `rxResource()` for local read only views driven by `input()` signals. Use NgRx `signalStore` (`@ngrx/signals`) for mutations, transactions, or shared domain state, handling loading and error state via `patchState`. Never use `BehaviorSubject` or raw `HttpClient` subscriptions in components.
- **Accessibility & semantic HTML**: Manage state driven ARIA attributes internally via `computed()` host bindings. Use native semantic elements (`<button>`, `<a href>`, `<input>`, `<label>`, `<dialog>`, `role="alert"`, `role="status"`) so Playwright locates elements by role and label first, scoped via chained locators and never fixed sleeps.
- **Production safe motion**: Use the Web Animations API (`element.animate()`) for stateful or choreographed motion (reserve CSS `transition` for simple hover or focus). Pair `animation.finished` with a `setTimeout` safety fallback cleared in `DestroyRef.onDestroy()`, use `requestAnimationFrame()` before layout measurements, and guard browser APIs with `DOCUMENT.defaultView` and `(prefers-reduced-motion: no-preference)`.

## Agent skills

- [angular-developer](../../.agents/skills/angular-developer/): `angular/skills`, Angular 21+ standalone components, signals, routing, forms, and testing
- [angular-new-app](../../.agents/skills/angular-new-app/): `angular/skills`, Angular CLI project and schematic patterns

MCP servers: angular-cli (connected)

## Related specs

- [0001 Stack & architecture](../../docs/specs/0001-stack-and-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
