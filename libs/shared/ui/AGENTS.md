# Shared UI (`libs/shared/ui`)

## Overview

Reusable Matcha Sage Expressive UI primitives (`@fitnessos/shared/ui`, prefix `fos`, tags `domain:shared`, `type:ui`, `platform:web`) built with Angular standalone components, `@angular/cdk`, Angular Material M3, and SCSS. Inherits all rules from root [AGENTS.md](../../../AGENTS.md) and Angular conventions from [apps/web/AGENTS.md](../../../apps/web/AGENTS.md).

## Key files

| File | Owns |
|---|---|
| `libs/shared/ui/project.json` | Nx library tags, `fos` selector prefix, and targets |
| `libs/shared/ui/src/index.ts` | Public barrel exporting reusable UI primitives |

## Commands

```bash
pnpm nx lint shared-ui
pnpm nx test shared-ui
```

## Conventions

- Stay strictly presentational (`type:ui`): depend only on `type:ui`, `type:util`, and `type:contract`, never on feature stores or HTTP services.
- Hide structural complexity behind clean signal inputs and outputs, managing ARIA state via `computed()` host bindings.

## Agent skills

- [angular-developer](../../../.agents/skills/angular-developer/): `angular/skills`, Angular 21+ standalone components, signals, and accessibility patterns

## Related specs

- [0001 Stack & architecture](../../../docs/specs/0001-stack-and-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
