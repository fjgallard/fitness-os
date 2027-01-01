# Shared Util (`libs/shared/util`)

## Overview

Pure cross domain helper functions (`@fitnessos/shared/util`, tags `domain:shared`, `type:util`, `platform:universal`) for date keys, timezone math, and macro arithmetic shared by `apps/web` and `apps/api`. Inherits all rules from root [AGENTS.md](../../../AGENTS.md).

## Key files

| File | Owns |
|---|---|
| `libs/shared/util/project.json` | Nx library tags and target configuration |
| `libs/shared/util/src/index.ts` | Public barrel exporting pure utility functions |

## Commands

```bash
pnpm nx lint shared-util
pnpm nx test shared-util
```

## Conventions

- Keep every export pure, deterministic, and platform neutral (`platform:universal`, `type:util`): no Angular, NestJS, DOM, or Node only imports.

## Related specs

- [0001 Stack & architecture](../../../docs/specs/0001-stack-and-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
