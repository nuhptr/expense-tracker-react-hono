# Expense Tracker (`expense-tracker-react-hono`)

A full-stack expense tracking monorepo managed with **Turborepo** and **Bun Workspaces** (`apps/*`), built with **Hono**, **Zod**, **Neon PostgreSQL**, **Drizzle ORM**, **Better Auth**, **React 19**, **Nanostores**, **Vite**, and **Tailwind CSS v4**. Organized with **MVC + Repository/Service** separation in `apps/server` and **MVVM** architecture in `apps/web`, with `@expense-tracker/server` owning and exporting the shared Zod schemas and API DTO contracts directly to `@expense-tracker/web`.

---

## Architecture (`docs/architecture.png`)

The diagram in `docs/architecture.png` captures both the active 2-workspace monorepo implementation and the remaining roadmap items.

### Current Implementation

- **Monorepo Orchestration**: **Turborepo** (`turbo.json`) + **Bun Workspaces** (`apps/*`).
- **Backend & Shared Contracts (`apps/server`, `@expense-tracker/server`)**: Bun + Hono REST API using MVC + Repository/Service layers, a dedicated `application/` assembly folder (composition root + pure HTTP wiring), per-folder `@/*` TypeScript path aliases, Zod validation (`@hono/zod-validator`), and package exports `./models` (`@expense-tracker/server/models`: Zod schemas, model/DTO types, and repository/service ports through `models/index.ts`) and `./app` (`ApiRoutes` for Hono RPC).
- **Database (`Neon PG + Drizzle ORM`)**: Implemented via `apps/server/drizzle.config.ts` and `DrizzleExpenseRepository` (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`), with automatic fallback to `InMemoryExpenseRepository` for local development or tests when `DATABASE_URL` is a placeholder.
- **Authentication (`Better Auth`)**: Implemented with Better Auth (`/api/auth/*`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `createRequireAuthMiddleware` on the server, and `better-auth/react` on the frontend), replacing Kinde Auth from `docs/architecture.png`.
- **Frontend (`apps/web`, `@expense-tracker/web`)**: React 19 + Vite 8 (Rolldown + Oxc) + React Compiler (`reactCompilerPreset`) + Tailwind CSS v4 application following MVVM (`models/`, `viewmodels/`, `views/`, `styles/`, `lib/`), powered by **Nanostores** (`nanostores` + `@nanostores/react`: `map`, `computed`, `useStore`) for reactive ViewModel state, a typed **Hono RPC** client (`hc<ApiRoutes>`) for expense requests, shadcn/ui primitives, Better Auth session flows, basic SEO metadata (`index.html`, `robots.txt`, `sitemap.xml`), and a Vite `/api` development proxy to `http://127.0.0.1:3000`.

### Planned Roadmap (`docs/architecture.png`)

- **TanStack Ecosystem**: **TanStack Query**, **TanStack Router**, and **TanStack Form**.
- **UX Optimization**: **Frontend Caching & Optimistic Updates**.
- **Deployment**: **Fly.io** hosting.

---

## Monorepo Layout

```text
expense-tracker-react-hono/
├── docs/
│   └── architecture.png                  # System architecture blueprint
├── apps/
│   ├── server/                           # @expense-tracker/server (Bun + Hono, MVC + Repository/Service)
│   │   ├── application/                  # Composition root & HTTP assembly (`create-server-application`, `create-http-application`)
│   │   ├── auth/                         # Better Auth configuration & `/api/auth/*` handler
│   │   ├── config/                       # Environment configuration & validation helpers
│   │   ├── controllers/                  # HTTP request/response handlers
│   │   ├── database/                     # Neon PostgreSQL + Drizzle ORM client & schema
│   │   ├── middleware/                   # Session authorization (`createRequireAuthMiddleware`)
│   │   ├── models/                       # Zod schemas, data model/DTO contracts & ports (barrel `./models`)
│   │   ├── repositories/                 # Repository contracts, Drizzle & InMemory adapters
│   │   ├── routes/                       # Hono route definitions
│   │   ├── services/                     # Business logic layer
│   │   ├── tests/                        # Bun unit/integration tests
│   │   ├── drizzle/                      # Generated Drizzle SQL migrations
│   │   ├── .env.example                  # Server environment variable template
│   │   ├── app.ts                        # Thin Hono entry exporting `ApiRoutes` (`./app`)
│   │   ├── drizzle.config.ts             # Drizzle Kit configuration
│   │   ├── index.ts                      # Bun server entrypoint
│   │   ├── package.json
│   │   └── tsconfig.json                 # TypeScript config & per-folder `@/*` aliases
│   └── web/                              # @expense-tracker/web (React 19 + Vite + Tailwind CSS v4, MVVM)
│       ├── src/
│       │   ├── models/                   # Auth & expense domain contracts, gateways & types
│       │   ├── viewmodels/               # Nanostores ViewModels (`map`, `computed`, `useStore`) for auth & expenses
│       │   ├── views/
│       │   │   ├── layouts/              # Page shell layouts
│       │   │   ├── components/           # UI primitives (`ui/`), `auth-card.tsx`, `form-field.tsx`, `session-banner.tsx`, `expense-list-item.tsx`
│       │   │   └── sections/             # Page sections
│       │   ├── styles/                   # Tailwind CSS v4 `index.css` & `tokens.css`
│       │   ├── lib/                      # `auth-client.ts`, `class-names.ts`, `hono-rpc-client.ts`, `expense-formatters.ts`
│       │   ├── App.tsx                   # Root application component
│       │   └── main.tsx                  # React mount entrypoint
│       ├── components.json               # shadcn/ui configuration
│       ├── package.json
│       ├── readme.md                     # Web app documentation
│       ├── tsconfig.json
│       └── vite.config.ts                # Vite configuration & `/api` proxy
├── .gitignore
├── .prettierignore
├── .prettierrc
├── agents.md                             # Engineering guide for contributors & AI agents
├── bun.lock
├── package.json                          # Root workspace & Turborepo scripts
├── readme.md
└── turbo.json                            # Turborepo v2 pipeline configuration
```

---

## Quick Start

1. **Install all workspace dependencies** from the repository root:

```bash
bun install
```

2. **Configure backend environment variables** in `apps/server/.env` (for Neon PostgreSQL via Drizzle ORM and Better Auth):

```bash
cp apps/server/.env.example apps/server/.env
```

Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `BETTER_AUTH_TRUSTED_ORIGINS` inside `apps/server/.env` (if `DATABASE_URL` remains a placeholder, the backend falls back to `InMemoryExpenseRepository` for local development).

#### Generating `BETTER_AUTH_SECRET`

`BETTER_AUTH_SECRET` must be a high-entropy random string of at least 32 characters. Generate one with any of the following commands:

```bash
bunx --bun auth@latest secret                                                                     # Better Auth CLI
openssl rand -base64 32                                                                           # 44 characters
bun -e 'console.log(Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("hex"))'     # 64 characters
```

Use the generated value in `apps/server/.env` for local development, or set it as the `BETTER_AUTH_SECRET` Environment Variable in Vercel for production. Never commit the secret to Git, use a different value per environment, and keep localhost values out of production. To rotate without invalidating existing sessions, use `BETTER_AUTH_SECRETS` with versioned entries (for example `2:new-secret,1:old-secret`).

3. **Push or migrate the Drizzle schema** to Neon PostgreSQL once `apps/server/.env` has a valid `DATABASE_URL` / `DATABASE_URL_UNPOOLED`:

```bash
bun run --cwd apps/server db:push
# or apply generated migrations:
bun run --cwd apps/server db:migrate
```

4. **Start both backend and frontend dev servers** together via Turborepo:

```bash
bun run dev
```

Or run them individually:

```bash
bun run dev:server
bun run dev:web
```

The Vite dev server in `apps/web` proxies requests under `/api/*` directly to the Bun/Hono backend at `http://127.0.0.1:3000`.

---

## Turborepo & Database Scripts

Run Turborepo commands from the repository root:

| Script       | Command              | Description                                                    |
| :----------- | :------------------- | :------------------------------------------------------------- |
| `dev`        | `bun run dev`        | Start all workspace dev servers (`turbo run dev`)              |
| `dev:server` | `bun run dev:server` | Start `@expense-tracker/server` in watch mode                  |
| `dev:web`    | `bun run dev:web`    | Start `@expense-tracker/web` Vite dev server with `/api` proxy |
| `build`      | `bun run build`      | Build all workspaces (`turbo run build`)                       |
| `typecheck`  | `bun run typecheck`  | Type-check all workspaces (`turbo run typecheck`)              |
| `lint`       | `bun run lint`       | Lint all workspaces (`turbo run lint`)                         |
| `test`       | `bun run test`       | Run test suites across workspaces (`turbo run test`)           |

Drizzle Kit database commands (`apps/server`):

| Script        | Command                                 | Description                             |
| :------------ | :-------------------------------------- | :-------------------------------------- |
| `db:generate` | `bun run --cwd apps/server db:generate` | Generate Drizzle SQL migrations         |
| `db:migrate`  | `bun run --cwd apps/server db:migrate`  | Run pending Drizzle migrations          |
| `db:push`     | `bun run --cwd apps/server db:push`     | Push schema directly to Neon PostgreSQL |
| `db:studio`   | `bun run --cwd apps/server db:studio`   | Open Drizzle Studio database UI         |

---

## API Endpoints

| Method   | Path                | Auth Required    | Description                                                                            |
| :------- | :------------------ | :--------------- | :------------------------------------------------------------------------------------- |
| `GET`    | `/test`             | No               | Health/smoke endpoint returning `{ "message": "Hello, world!" }`                       |
| `ALL`    | `/api/auth/*`       | Public / Session | Better Auth endpoints (sign-up, sign-in, sign-out, session management)                 |
| `GET`    | `/api/expenses`     | Yes              | List expenses for the authenticated session                                            |
| `POST`   | `/api/expenses`     | Yes              | Create a new expense (validated with Zod schema from `@expense-tracker/server/models`) |
| `GET`    | `/api/expenses/:id` | Yes              | Fetch a single expense by numeric ID                                                   |
| `DELETE` | `/api/expenses/:id` | Yes              | Delete an expense by numeric ID                                                        |
