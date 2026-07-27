# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port from `$PORT`, defaults to 8080 in dev)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes to the dev database (dev only)
- Health check endpoint: `GET /api/healthz` → `{ "status": "ok" }`

## Stack

- pnpm workspaces, Node.js 20 (v20.20.0), TypeScript 5.9
- API: Express 5
- DB: PostgreSQL 16 + Drizzle ORM (Replit managed; `DATABASE_URL` is set automatically)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/`)
- Build: esbuild (CJS bundle via `artifacts/api-server/build.mjs`)

## Where things live

- `artifacts/api-server/` — Express 5 API server (entry: `src/index.ts`, routes: `src/routes/`)
- `lib/db/` — Drizzle ORM schema and DB client (`src/schema/index.ts` — currently empty, add tables here)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contracts)
- `lib/api-zod/` — Zod schemas generated from the OpenAPI spec
- `lib/api-client-react/` — React Query hooks generated from the OpenAPI spec

## Architecture decisions

- `DATABASE_URL` is runtime-managed by Replit — never set it manually; it is always available in the environment.
- API routes are mounted under `/api` prefix in `app.ts`.
- The DB schema (`lib/db/src/schema/index.ts`) is the source of truth; run `pnpm --filter @workspace/db run push` after any schema change to sync the dev database.

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm install` from the workspace root before starting workflows; artifact-level `node_modules` are linked from the root store.
- The DB schema is empty by default — define tables in `lib/db/src/schema/` and push before using Drizzle queries in routes.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
