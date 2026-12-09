# Expense Tracker Frontend (`@expense-tracker/frontend`)

React 19 + Vite 8 (Rolldown + Oxc) + React Compiler (`reactCompilerPreset`) + Tailwind CSS v4 frontend workspace for `expense-tracker-react-hono`, organized with an **MVVM** directory structure, **Nanostores** (`nanostores` + `@nanostores/react`) reactive ViewModels, **Better Auth** (`better-auth/react`) session integration, and shadcn/ui primitives. Consumes Zod schemas, API DTO contracts, and Hono RPC route types directly from `@expense-tracker/server`.

---

## MVVM Structure (`src/`)

```text
frontend/src/
├── models/             # Auth & expense domain contracts (`auth.model.ts`, `auth.gateway.ts`, `expense.model.ts`, `expense.gateway.ts`)
├── viewmodels/         # Nanostores (`map`, `computed`) & `useStore` hooks (`auth.viewmodel.ts`, `use-auth-viewmodel.ts`, `expense.viewmodel.ts`, `use-expense-viewmodel.ts`)
├── views/
│   ├── layouts/        # Page shell layouts (`application-layout.tsx`)
│   ├── components/     # `ui/` primitives, `auth-card.tsx`, `form-field.tsx`, `session-banner.tsx`, `expense-list-item.tsx`, `expense-summary-card.tsx`
│   └── sections/       # Composed domain sections (`expense-overview-section.tsx`)
├── styles/             # Tailwind CSS v4 entry stylesheet (`index.css`) & CSS variables (`tokens.css`)
├── lib/                # `auth-client.ts` (Better Auth), `class-names.ts`, `hono-rpc-client.ts`, `expense-formatters.ts`
├── App.tsx             # Root view component
└── main.tsx            # React DOM entrypoint
```

---

## Better Auth Client Integration

Authentication is wired through strict MVVM layers:

- **`src/lib/auth-client.ts`**: Configures the `better-auth/react` client communicating with `/api/auth/*` via the Vite proxy.
- **`src/models/auth.model.ts` & `src/models/auth.gateway.ts`**: Define immutable auth user/session/credential contracts and the gateway interface wrapping Better Auth operations.
- **`src/viewmodels/auth.viewmodel.ts` & `src/viewmodels/use-auth-viewmodel.ts`**: Manage sign-in, sign-up, sign-out, loading, and validation/error states.
- **`src/views/components/auth-card.tsx`, `form-field.tsx`, & `session-banner.tsx`**: Presentational components rendering the auth form, reusable labeled fields, and active session banner.

---

## Reactive State Management (Nanostores)

ViewModel state in `@expense-tracker/frontend` is powered by **Nanostores** (`nanostores` + `@nanostores/react`) so business state remains framework-agnostic and cleanly separated from React rendering:

- **`map` (`nanostores`)**: Holds reactive object state inside `AuthViewModel` and `ExpenseViewModel`.
- **`computed` (`nanostores`)**: Derives read-only computed state (such as formatted expense totals and summary slices) automatically from underlying stores.
- **`useStore` (`@nanostores/react`)**: Subscribes React hooks (`useAuthViewModel` and `useExpenseViewModel`) to Nanostores atoms/maps with minimal re-renders.

---

## Path Aliases & Shared Contracts

Path aliases are configured in `frontend/tsconfig.app.json` and `frontend/vite.config.ts` without the deprecated `baseUrl` compiler option:

| Alias / Export | Path / Source |
| :--- | :--- |
| `@/*` | `./src/*` |
| `@models/*` | `./src/models/*` |
| `@viewmodels/*` | `./src/viewmodels/*` |
| `@views/*` | `./src/views/*` |
| `@styles/*` | `./src/styles/*` |
| `@lib/*` | `./src/lib/*` |
| `@expense-tracker/server/models` | Shared Zod schemas and API DTO contracts exported from `server` |
| `@expense-tracker/server/app` | Exported `ApiRoutes` type consumed by the typed Hono RPC client |

---

## Hono RPC Client

Expense requests use **Hono RPC** instead of hand-written fetch URLs:

- **`src/lib/hono-rpc-client.ts`**: Creates `hc<ApiRoutes>("/")` with `credentials: "include"` and exposes `ensureSuccessfulRpcResponse` for consistent error messages. The base is the site origin because `/api` is already part of `ApiRoutes`.
- **`src/models/expense.gateway.ts`**: `HonoRpcExpenseGateway` calls `$get`, `$post`, and `$delete` through the typed client, so route paths, path params, and JSON payloads follow the backend contract from `@expense-tracker/server/app`.
- **`src/App.tsx`**: Injects `HonoRpcExpenseGateway` into the expense ViewModel, keeping the `ExpenseGateway` abstraction intact for dependency inversion.
- The web `tsconfig.app.json` mirrors the backend `@/` aliases so the type-only `ApiRoutes` import resolves during type-checking. Web application code still uses `@models/*`, `@viewmodels/*`, `@views/*`, `@styles/*`, and `@lib/*`.

---

## SEO

Basic SEO is configured in `frontend/index.html` (title, description, robots, theme-color, Open Graph) plus static `frontend/public/robots.txt` and `frontend/public/sitemap.xml`. Update the sitemap domain to the production URL before deploying.

---

## Vite API Proxy

During local development, `frontend/vite.config.ts` configures a `/api` proxy targeting `http://127.0.0.1:3000` so both `/api/auth/*` and `/api/expenses/*` requests forward seamlessly to `@expense-tracker/server` with session cookies preserved and without CORS issues.

---

## shadcn/ui Configuration (`components.json`)

- **Style**: `new-york` (`lucide` icon library, CSS variables enabled)
- **Tailwind CSS Entry**: `src/styles/index.css`
- **Aliases**:
  - `components`: `@views/components`
  - `ui`: `@views/components/ui`
  - `utils`: `@lib/class-names`
  - `lib`: `@lib`
  - `hooks`: `@viewmodels`

---

## Scripts

Run via Turborepo from the repository root:

| Command | Description |
| :--- | :--- |
| `bun run dev:frontend` | Start Vite dev server (`turbo run dev --filter=@expense-tracker/frontend`) |
| `bun run build` | Build all workspaces including `@expense-tracker/frontend` |
| `bun run typecheck` | Run TypeScript checks across all workspaces |
| `bun run lint` | Run ESLint checks across all workspaces |

Or run directly inside `frontend/`:

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `bun run dev` | Start Vite dev server (`vite`) |
| `typecheck` | `bun run typecheck` | Run TypeScript checks (`tsc -b --noEmit`) |
| `lint` | `bun run lint` | Run ESLint across `frontend/` |
| `build` | `bun run build` | Build production assets (`tsc -b && vite build`) |
| `preview` | `bun run preview` | Preview production build (`vite preview`) |
