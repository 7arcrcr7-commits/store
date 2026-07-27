# بيس ماركت — متجر eFootball

لوحة تشغيل عربية لمتجر مستقل لشحن الكوينز وحسابات eFootball / بيس، مع صلاحيات واضحة للمالك والأدمنز.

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

- لوحة عربية باتجاه RTL لإدارة متجر eFootball / بيس فقط.
- بانر عروض للشحن والكوينز وحسابات الموسم.
- طلبات حسابات يعرضها الأدمنز، ولا تظهر في المتجر إلا بعد قرار مالك المتجر.
- أزرار قبول ورفض للمالك، مع تبديل تجريبي يوضح الفرق بين صلاحيات المالك والأدمن.
- بحث وتصفية حسب اللاعب والأدمن وحالة الطلب، مع إضافة عروض جديدة محليًا في المعاينة التجريبية.

## User preferences

- الواجهة عربية بالكامل ولا تدعم الإنجليزية في تجربة المستخدم الحالية.
- التصميم يجب أن يكون احترافيًا ومبنيًا على منطق واضح لمتجر eFootball / بيس، وليس منصة مرتبطة بلعبة FC.

## Gotchas

- Always run `pnpm install` from the workspace root before starting workflows; artifact-level `node_modules` are linked from the root store.
- The DB schema is empty by default — define tables in `lib/db/src/schema/` and push before using Drizzle queries in routes.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
