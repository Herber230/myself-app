# 27. TypeScript 7 waits for its API

- Status: Accepted
- Date: 2026-11-30
- Area: platform
- Read when: about to move the workspace to TypeScript 7, `nx` fails with `tsModule.readConfigFile is not a function`, `typescript-eslint` warns about an unsupported TypeScript version, or the type check feels slow enough to want the native compiler

## Context

TypeScript 7.0.2 is the native compiler. #59 asked whether the workspace,
on 6.0.3, could move to it. The spike installed 7.0.2 in place of 6.0.3 on
Nx 24.1.0 and measured on 2026-11-30:

- **The compiler itself is ready for this code.** `tsc --build tsconfig.json`
  over every project, from clean outputs, reported no error. It took 0.79s
  wall-clock against 4.80s on 6.0.3.
- **Nx is not.** With 7.0.2 installed, every Nx command fails while building the
  project graph: `nx/js/dependencies-and-lockfile`, `@nx/js/typescript`,
  `@nx/eslint/plugin` and `@nx/playwright/plugin` all call TypeScript's
  JavaScript API (`tsModule.readConfigFile is not a function`). 7.0 ships a
  binary and no such API.
- **typescript-eslint is not.** 8.74.0, the latest, peers
  `typescript >=4.8.4 <6.1.0`. Type-aware lint rules load TypeScript's API in
  process, which is the same gap.

Running two compilers is possible: TypeScript 7 for `typecheck` under an alias,
6 for Nx and lint. It would mean two answers to "does this type-check", and
a type error one of them sees and the other does not.

## Decision

The workspace stays on TypeScript 6.0.3, as one compiler. There is no alias
and no second `typecheck`.

## Trigger

Move when Nx resolves its graph with TypeScript 7 installed and
`typescript-eslint` peers it: re-run the spike above, then do the move in one
commit.

## Consequences

- The type check keeps its current speed, about 20s for `nx run-many -t
typecheck` with `--parallel=1` from clean outputs.
- #59 is closed by this record, and the trigger above replaces it.
