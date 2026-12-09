# Agent Engineering Guide

Engineering standards, monorepo boundaries, and workflow conventions for AI agents and contributors working in `expense-tracker-react-hono`.

---

## 1. System Architecture (`docs/architecture.png`)

Refer to `docs/architecture.png` for the full system blueprint. Keep a strict distinction between what is **currently implemented** in this 2-workspace Turborepo monorepo and what is **planned on the architecture roadmap** so documentation, tests, and code never assume unimplemented infrastructure exists.

### Currently Implemented

- **Monorepo & Task Orchestration**: **Turborepo** (`turbo.json`) + **Bun Workspaces** (`apps/*`), consisting of two workspaces: `apps/server` (`@expense-tracker/server`) and `apps/web` (`@expense-tracker/web`).
- **Backend Runtime, Contracts & Framework (`apps/server`, `@expense-tracker/server`)**: Bun + Hono REST API structured with **MVC + Repository/Service** layers, a dedicated `application/` assembly folder (composition root + pure HTTP wiring), and strict **Zod** schema validation via `@hono/zod-validator`. Server source uses per-folder `@/*` TypeScript path aliases (`apps/server/tsconfig.json`). `@expense-tracker/server` owns the Zod validation schemas and shared API DTO contracts, exporting `./models` (`@expense-tracker/server/models`) and `./app` (`ApiRoutes` type from `apps/server/app.ts`) directly to `@expense-tracker/web`.
- **Relational Database & Persistence**: **Neon PostgreSQL + Drizzle ORM** (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `apps/server/drizzle.config.ts`, `DrizzleExpenseRepository`), with `InMemoryExpenseRepository` retained as a fallback/test adapter when `DATABASE_URL` is unset or a placeholder.
- **Authentication & Authorization**: **Better Auth** (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `/api/auth/*`, `createRequireAuthMiddleware` on the Hono backend, and `better-auth/react` client in `apps/web`), replacing Kinde Auth shown in `docs/architecture.png`.
- **Frontend Stack (`apps/web`, `@expense-tracker/web`)**: React 19 + Vite 8 (Rolldown + Oxc) + React Compiler (`reactCompilerPreset`) + Tailwind CSS v4 structured using **MVVM** (`models/`, `viewmodels/`, `views/`, `styles/`, `lib/`), **Nanostores** (`nanostores` + `@nanostores/react`: `map`, `computed`, `useStore`) for reactive ViewModel state, a typed **Hono RPC** client (`hc<ApiRoutes>` in `lib/hono-rpc-client.ts`) for expense requests, and a Vite `/api` development proxy forwarding requests to `http://127.0.0.1:3000`.
- **UI Primitives**: shadcn/ui (`new-york` style) + Radix UI (`@radix-ui/react-slot`) + `lucide-react` + `class-variance-authority` + `tailwind-merge`.

### Planned Architecture Roadmap (Shown in `docs/architecture.png`)

- **TanStack Suite**: **TanStack Query** (server-state fetching/caching), **TanStack Router** (type-safe client routing), and **TanStack Form** (schema-backed form state and validation).
- **Frontend Caching & Optimistic Updates**: Query cache invalidation and optimistic UI mutations layered onto TanStack Query.
- **Deployment Target**: **Fly.io** hosting the Bun/Hono server and built web bundle.

---

## 2. Monorepo Structure

Keep the folder hierarchy flat, shallow, and lowercase kebab-case. Do not introduce single-child wrapper folders or numeric/alphabetical ordering prefixes (such as `01-` or `a-`). Each workspace owns its own `tsconfig.json`; do not reintroduce a root `tsconfig.json`.

```text
expense-tracker-react-hono/
├── docs/
│   └── architecture.png                  # System architecture diagram (current + roadmap)
├── apps/
│   ├── server/                           # @expense-tracker/server (Bun + Hono, MVC + Repository/Service)
│   │   ├── application/                  # Composition root (`create-server-application.ts`) & HTTP assembly (`create-http-application.ts`)
│   │   ├── auth/                         # Better Auth server configuration & `/api/auth/*` integration
│   │   ├── config/                       # Environment configuration & validation helpers
│   │   ├── controllers/                  # HTTP request/response handlers delegating to services
│   │   ├── database/                     # Neon PostgreSQL + Drizzle ORM client & schema definitions
│   │   ├── middleware/                   # Auth middleware (`createRequireAuthMiddleware`) & request guards
│   │   ├── models/                       # Zod schemas, model/DTO types & ports (barrel `./models`)
│   │   ├── repositories/                 # Persistence contracts, `DrizzleExpenseRepository`, & `InMemoryExpenseRepository`
│   │   ├── routes/                       # Hono route definitions & Zod validation middleware
│   │   ├── services/                     # Business logic orchestrating repositories
│   │   ├── tests/                        # Bun test suites (`bun test`)
│   │   ├── drizzle/                      # Generated Drizzle SQL migrations
│   │   ├── .env.example                  # Environment variable template (Neon DB + Better Auth)
│   │   ├── app.ts                        # Thin Hono entry exporting `ApiRoutes` (`./app`)
│   │   ├── drizzle.config.ts             # Drizzle Kit schema & migration configuration
│   │   ├── index.ts                      # Bun.serve entrypoint
│   │   ├── package.json                  # Workspace manifest (`@expense-tracker/server`)
│   │   └── tsconfig.json                 # Server TypeScript config & per-folder `@/*` aliases
│   └── web/                              # @expense-tracker/web (React 19 + Vite + Tailwind CSS v4, MVVM)
│       ├── public/                       # Static public assets
│       ├── src/
│       │   ├── models/                   # Domain interfaces, gateways (`auth.model.ts`, `auth.gateway.ts`, `expense.*`)
│       │   ├── viewmodels/               # Nanostores (`map`, `computed`) & `useStore` hooks (`auth.viewmodel.ts`, `use-auth-viewmodel.ts`, `expense.*`)
│       │   ├── views/
│       │   │   ├── layouts/              # Page shell layouts
│       │   │   ├── components/           # UI primitives (`ui/`), `auth-card.tsx`, `form-field.tsx`, `session-banner.tsx`, `expense-list-item.tsx`
│       │   │   └── sections/             # Domain page sections composed from components
│       │   ├── styles/                   # Tailwind CSS v4 `index.css` (`@theme`) & `tokens.css` (CSS variables)
│       │   ├── lib/                      # Shared utilities (`auth-client.ts`, `class-names.ts`, `hono-rpc-client.ts`, `expense-formatters.ts`)
│       │   ├── App.tsx                   # Root application view
│       │   └── main.tsx                  # React DOM mount entrypoint
│       ├── components.json               # shadcn/ui configuration
│       ├── eslint.config.js              # ESLint configuration
│       ├── index.html                    # Vite HTML template
│       ├── package.json                  # Workspace manifest (`@expense-tracker/web`)
│       ├── readme.md                     # Web app documentation (strictly lowercase)
│       ├── tsconfig.app.json             # App TypeScript config & path aliases
│       ├── tsconfig.json                 # Web TypeScript references
│       ├── tsconfig.node.json            # Vite/Node TypeScript config
│       └── vite.config.ts                # Vite plugins, path aliases, & `/api` proxy
├── .gitignore
├── .prettierignore                       # Ignored build, lockfile, cache, and asset paths
├── .prettierrc                           # Shared Prettier formatting configuration
├── agents.md                             # Engineering guide for agents (strictly lowercase)
├── bun.lock                              # Monorepo Bun lockfile
├── package.json                          # Root workspace & Turborepo scripts
├── readme.md                             # Repository documentation (strictly lowercase)
└── turbo.json                            # Turborepo v2 task pipeline (`tasks`)
```

### Workspace Packages & Exports

| Package | Directory | Purpose |
| :--- | :--- | :--- |
| `@expense-tracker/server` | `apps/server` | Bun + Hono backend; owns `expense.schema.ts` (Zod), `expense.model.ts` (types/DTO), and `expense.contracts.ts` (ports), exporting `./models` (barrel `index.ts` via `@expense-tracker/server/models`) and `./app` (`ApiRoutes` for Hono RPC) directly to `@expense-tracker/web` |
| `@expense-tracker/web` | `apps/web` | React 19 + Vite + Tailwind CSS v4 MVVM frontend consuming `@expense-tracker/server/models` and `@expense-tracker/server/app` |

### TypeScript Path Aliases

**Frontend (`apps/web/`)** — configured in `apps/web/tsconfig.app.json` and `apps/web/vite.config.ts` **without** the deprecated `baseUrl` option:

| Alias | Target |
| :--- | :--- |
| `@/*` | `./src/*` |
| `@models/*` | `./src/models/*` |
| `@viewmodels/*` | `./src/viewmodels/*` |
| `@views/*` | `./src/views/*` |
| `@styles/*` | `./src/styles/*` |
| `@lib/*` | `./src/lib/*` |

**Backend (`apps/server/`)** — configured as explicit per-folder mappings in `apps/server/tsconfig.json` (no `baseUrl`), resolved by both `tsc --noEmit` and the Bun runtime. Keep same-folder imports as `./...` and never alias the shared `models/` surface from `apps/web`, which resolves it through its own `@` alias:

| Alias | Target |
| :--- | :--- |
| `@/application/*` | `./application/*` |
| `@/auth/*` | `./auth/*` |
| `@/config/*` | `./config/*` |
| `@/controllers/*` | `./controllers/*` |
| `@/database/*` | `./database/*` |
| `@/middleware/*` | `./middleware/*` |
| `@/models/*` | `./models/*` |
| `@/repositories/*` | `./repositories/*` |
| `@/routes/*` | `./routes/*` |
| `@/services/*` | `./services/*` |

`apps/web/tsconfig.app.json` mirrors these backend aliases so the type-only import of `ApiRoutes` from `@expense-tracker/server/app` can be type-checked without pulling unresolved `@/` specifiers. Do not use those mirrored backend aliases in web application code; web code continues to use `@models/*`, `@viewmodels/*`, `@views/*`, `@styles/*`, and `@lib/*`.

---

## 3. Mandatory Engineering Principles

### 3.1 SOLID Principles (Backend MVC & Frontend MVVM)

Every module across `apps/server/` and `apps/web/` must adhere to all five SOLID principles:

1. **Single Responsibility Principle (SRP)**:
   - Backend (`apps/server/`): `application/` owns the composition root (dependency wiring) and pure HTTP assembly (CORS, health check, route mounting); `models/` own Zod schemas, domain interfaces, and shared API DTO contracts; `repositories/` handle data access; `services/` enforce domain rules; `controllers/` map HTTP requests/responses; `routes/` wire endpoints and validators.
   - Frontend (`apps/web/src/`): `models/` define domain contracts and API gateways; `viewmodels/` manage reactive state and side effects using **Nanostores** (`map`, `computed`) bound to React via `@nanostores/react` (`useStore`); `views/` render UI cleanly without embedded API calls or hardcoded datasets.
2. **Open/Closed Principle (OCP)**:
   - Extend behavior via interfaces, composition, slots, and variants (`class-variance-authority`) rather than editing core primitives or duplicating conditionals.
3. **Liskov Substitution Principle (LSP)**:
   - Any repository implementation (e.g., a future Drizzle/PostgreSQL repository) must satisfy `ExpenseRepository` identically to `InMemoryExpenseRepository` without breaking callers.
4. **Interface Segregation Principle (ISP)**:
   - Keep interfaces and component props narrow and purpose-built; pass only the fields each consumer needs.
5. **Dependency Inversion Principle (DIP)**:
   - `DefaultExpenseService` depends on the `ExpenseRepository` abstraction injected via constructor/factory, never directly on a concrete storage driver. Frontend ViewModels accept gateway/service abstractions rather than hardcoding transport details.

### 3.2 File Size & Modularity (`< 120` Lines)

Every source file (`.ts`, `.tsx`, `.css`) under `apps/server/` and `apps/web/src/` must remain strictly under `120` lines. Keep files small and focused by decomposing cohesive responsibilities per SRP:

- **Schemas, Models & Ports**: Keep the layers separate per SRP: Zod validation schemas in `apps/server/models/expense.schema.ts`, data model/DTO types in `apps/server/models/expense.model.ts`, and repository/service ports in `apps/server/models/expense.contracts.ts`, all re-exported through the `apps/server/models/index.ts` barrel (`@expense-tracker/server/models`).
- **Stylesheets & Design Tokens**: Separate CSS custom property definitions (`apps/web/src/styles/tokens.css`) from Tailwind CSS v4 `@theme` bindings and base styles (`apps/web/src/styles/index.css`).
- **Shared Utilities & Transport Helpers**: Extract pure formatters (`apps/web/src/lib/expense-formatters.ts`), the typed Hono RPC client (`apps/web/src/lib/hono-rpc-client.ts`), and class-name helpers (`apps/web/src/lib/class-names.ts`) out of components, gateways, and ViewModels.
- **Presentational Components**: Extract repeating or self-contained UI rows and items (such as `apps/web/src/views/components/expense-list-item.tsx`) into dedicated components rather than growing section files past `120` lines.

### 3.3 Naming Standards (No Abbreviations or Single-Character Identifiers)

Never use single-letter or abbreviated variable, parameter, receiver, property, or import-alias names. Always use full, descriptive names.

| Context | Forbidden | Required |
| :--- | :--- | :--- |
| Hono route/controller handler | `c`, `ctx`, `req`, `res` | `context`, `httpRequest`, `httpResponse` |
| Repository & Service instances | `repo`, `svc`, `ctrl`, `db` | `expenseRepository`, `expenseService`, `expenseController`, `database` |
| Frontend utility helper | `cn`, `cls`, `fn` | `mergeClassNames`, `classNames`, `callback` |
| Polymorphic React element | `Comp`, `El` | `ElementComponent`, `TargetElement` |
| Errors, indices, and payloads | `err`, `e`, `i`, `idx`, `val`, `msg` | `validationError`, `event`, `index`, `value`, `message` |
| Import aliases | `import * as z`, `import * as R` | `import { z } from "zod"` (package export), descriptive namespace names |

**Backend Hono Example**:

```ts
/**
 * Menangani pembuatan data pengeluaran baru dari payload JSON yang telah tervalidasi.
 */
async createExpense(context: Context): Promise<Response> {
    const validatedPayload = context.req.valid("json")
    const createdExpense = await this.expenseService.createExpense(validatedPayload)
    return context.json({ message: "Expense created successfully", expense: createdExpense }, 201)
}
```

**Frontend React Example**:

```tsx
/**
 * Merender komponen tombol interaktif yang mendukung polimorfisme Slot serta variasi tampilan.
 */
function Button({
    className,
    variant,
    size,
    asChild = false,
    ...buttonProps
}: ButtonProps): React.JSX.Element {
    const ElementComponent = asChild ? Slot : "button"

    return (
        <ElementComponent
            data-slot="button"
            className={mergeClassNames(buttonVariants({ variant, size, className }))}
            {...buttonProps}
        />
    )
}
```

### 3.4 Mandatory JSDoc Use-Case Comments (`/** ... */`)

Document every module, interface, type alias, class, method, function, custom hook, and React component with a `/** ... */` JSDoc block written in clear, natural **Bahasa Indonesia** that explains its **use case** (what business or system problem it solves and when it is used).

### 3.5 Tailwind CSS v4 Canonical Classes

Always resolve Tailwind CSS v4 `canonicalSuggestion` diagnostics so templates and stylesheets stay warning-free:

- Prefer `focus-visible:ring-3` over `focus-visible:ring-[3px]`.
- Prefer `size-*` (e.g., `size-9`, `size-4`) over paired `w-* h-*` utilities.
- Prefer `shrink-0` over `flex-shrink-0` and `bg-linear-to-*` over `bg-gradient-to-*`.
- Prefer canonical spacing scale tokens over arbitrary pixel values whenever an exact scale token exists.

### 3.6 Package Manager & Formatting

- **Bun Only**: Always use `bun` (`bun install`, `bun add`, `bun run`, `bun test`, `bunx --bun`). Never use `npm`, `yarn`, or `pnpm`, and never commit `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`.
- **Prettier Rules (`.prettierrc`)**:
  - 4-space indentation (`"tabWidth": 4`, `"useTabs": false`)
  - No semicolons (`"semi": false`)
  - Double quotes (`"singleQuote": false`)
  - ES5 trailing commas (`"trailingComma": "es5"`)
  - 100-character print width (`"printWidth": 100`)
  - Bracket spacing enabled (`"bracketSpacing": true`)
  - Always parenthesize arrow function parameters (`"arrowParens": "always"`)
  - LF line endings (`"endOfLine": "lf"`)

### 3.7 Repository File Naming & Folder Hygiene

- Always keep `readme.md` and `agents.md` strictly lowercase (including `apps/web/readme.md`). Never create `README.md` or `AGENTS.md`.
- Use lowercase `kebab-case` for file and folder names (with PascalCase reserved only for React component files where already established, such as `App.tsx`).
- Keep directory hierarchies flat and purposeful; never create single-child wrapper directories or numeric/alphabetical ordering prefixes.

### 3.8 Git Conventional Commits & Simplified Git-Flow

- **Conventional Commits v1.0.0**:
  - Format: `<type>[optional scope]: <description>` (concise, imperative, lowercase, no trailing period).
  - Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
  - Breaking changes: append `!` after type/scope and/or include a `BREAKING CHANGE:` footer.
  - Include the co-author trailer preceded by a blank line:

    ```text
    Co-authored-by: Gemini <gemini@google.com>
    ```

- **Simplified Git-Flow**:
  - `main` is the single long-lived branch and must remain clean and release-ready (no permanent `develop` branch).
  - Create short-lived kebab-case branches from `main`: `feature/<name>`, `fix/<name>`, `hotfix/<name>`, `docs/<name>`, `chore/<name>`, `release/<version>`.
  - Merge via Pull Request after explicit user confirmation; keep merged branches intact unless manual deletion is requested.
  - Use strict SemVer tags (`vMAJOR.MINOR.PATCH`) for releases, and run `git push` only when explicitly requested.

### 3.9 Parallel Execution via Dedicated Subagents

When tasks span independent tracks (such as `apps/server`, `apps/web`, and root Turborepo/documentation), delegate parallel work to dedicated subagents (`be-agent`, `fe-agent`, docs/formatting agent). The coordinator aligns workspace contracts and path aliases up front, verifies builds, typechecks, lint, and tests across all Turborepo tasks, and reports a concise changelog.

---

## 4. Turborepo Commands Reference

Run all commands from the repository root using **Bun** (`turbo.json` defines `build`, `typecheck`, `lint`, `test`, and `dev` tasks):

| Command | Description |
| :--- | :--- |
| `bun install` | Install all monorepo workspace dependencies (`apps/*`) |
| `bun run dev` | Run `dev` across all workspaces via `turbo run dev` |
| `bun run dev:server` | Run only `@expense-tracker/server` dev server (`turbo run dev --filter=@expense-tracker/server`) |
| `bun run dev:web` | Run only `@expense-tracker/web` Vite dev server (`turbo run dev --filter=@expense-tracker/web`) |
| `bun run build` | Build all workspaces via `turbo run build` |
| `bun run typecheck` | Run TypeScript checks across all workspaces via `turbo run typecheck` |
| `bun run lint` | Run linting across all workspaces via `turbo run lint` |
| `bun run test` | Run test suites across all workspaces via `turbo run test` |

### Database & Drizzle Kit (`apps/server`)

Run schema generation, migrations, and inspection inside `@expense-tracker/server` after configuring `apps/server/.env`:

| Command | Description |
| :--- | :--- |
| `bun run --cwd apps/server db:generate` | Generate SQL migration files from Drizzle schema (`drizzle-kit generate`) |
| `bun run --cwd apps/server db:migrate` | Apply generated migrations to Neon PostgreSQL (`drizzle-kit migrate`) |
| `bun run --cwd apps/server db:push` | Push Drizzle schema changes directly to Neon PostgreSQL (`drizzle-kit push`) |
| `bun run --cwd apps/server db:studio` | Launch Drizzle Studio database browser (`drizzle-kit studio`) |
