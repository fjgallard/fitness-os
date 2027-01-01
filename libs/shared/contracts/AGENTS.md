# Shared Contracts (`libs/shared/contracts`)

## Overview

Universal Zod schemas and inferred TypeScript DTOs (`@fitnessos/shared/contracts`, tags `domain:shared`, `type:contract`, `platform:universal`) serving as the single source of truth for NestJS request validation and Angular response types. Inherits all rules from root [AGENTS.md](../../../AGENTS.md).

## Key files

| File | Owns |
|---|---|
| `libs/shared/contracts/project.json` | Nx library tags and target configuration |
| `libs/shared/contracts/src/index.ts` | Public barrel exporting schemas and DTO types |

## Commands

```bash
pnpm nx lint shared-contracts
pnpm nx test shared-contracts
```

## Conventions

- Keep this library strictly universal: no Angular, DOM, NestJS, or Node only imports (`platform:universal`, `type:contract`).
- Export both the Zod schema and its `z.infer<typeof ...>` TypeScript type using named exports only.

## Related specs

- [0001 Stack & architecture](../../../docs/specs/0001-stack-and-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
