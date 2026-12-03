# Admin Panel Boilerplate

Next.js 16 admin panel: httpOnly-cookie auth through a BFF, RBAC, feature folders, a full set of shared components, and a live theme customizer.

## Quick start

```bash
npm install
cp .env.example .env.local        # BACKEND_URL=http://localhost:4010
npm run dev:mock                  # terminal 1: in-memory mock API on :4010
npm run dev                       # terminal 2: http://localhost:3000
```

Sign in with `admin@example.com` or `viewer@example.com`, password `Password123!`.

## Scripts

| Script                    | Does                                                                  |
| ------------------------- | --------------------------------------------------------------------- |
| `dev` / `build` / `start` | Next.js                                                               |
| `dev:mock`                | Mock backend (`scripts/mock-backend.mjs`)                             |
| `lint`                    | ESLint, including the architecture rules                              |
| `typecheck`               | `next typegen` + `tsc`                                                |
| `test`                    | Vitest unit tests                                                     |
| `test:e2e`                | Playwright against the mock backend (auth, refresh, CRUD, RBAC, a11y) |
| `check`                   | lint + typecheck + test + build                                       |

The pre-push hook runs `lint`, `typecheck`, `test` and `build`. CI (`.github/workflows/ci.yml`) runs them all plus e2e.

## Stack

Next.js 16 (App Router, `proxy.ts`, React Compiler) · React 19 · Tailwind v4 + shadcn/ui (Radix) · TanStack Query 5 + Table 8 · react-hook-form + zod 4 · zustand (UI state only) · nuqs (list state in the URL) · next-intl · motion · sonner · Vitest + Playwright.

## Structure

```
src/
  app/                     thin routes: they check auth and compose features
    (auth)/                login, forgot-password, reset-password
    (dashboard)/           layout (session + shell), /, users, settings, components, forbidden
    api/auth/*             login/logout/me/password routes (set or clear httpOnly cookies)
    api/bff/[...path]      proxies every other API call, attaching the token server-side
  features/<name>/         one folder per module: api/ (queryOptions, mutations), schemas/, components/, hooks/
    auth  dashboard  users  settings  showcase
  components/
    ui/                    shadcn primitives
    common/                shared blocks: GlobalTable, GlobalFilter, GlobalModal, ModulePageHeader, StatCard …
    custom/                form fields: CustomInput, CustomPasswordInput, CustomSelectControlled, date pickers …
    layout/                AppShell, AppSidebar (Liquid motion), AppHeader, CommandMenu, UserMenu
    auth/                  SessionProvider, <Can>
  config/                  app identity, env (t3), nav, permissions, API endpoint registry, axios client
  lib/                     api (BFF, envelope, errors), auth (session, DAL, redirect), permissions, theme settings
  hooks/ store/ utils/ types/
messages/en.json           every visible string
```

Rules (ESLint enforces them): features never import other features; `components/`, `hooks/`, `lib/` and `utils/` never import features; only `@/` imports.

## Auth and permissions

- The browser never sees a token. `/api/auth/login` stores the access and refresh tokens in httpOnly cookies; all other calls go same-origin to `/api/bff/*`, which adds the token and refreshes it once (single-flight) when it expires.
- Three checks: `src/proxy.ts` redirects signed-out users (optimistic) → `requireSession()` / `requirePermission()` in every page and route handler (authoritative) → `<Can>` / `usePermission()` hide UI (cosmetic). The backend must enforce permissions too.
- Permissions are `module.action` keys in `src/config/permissions.ts`; `module.manage` grants every action of the module.

## Connect a real API

1. `BACKEND_URL` in `.env.local`.
2. Paths in `src/config/api/api.ts`.
3. Response envelope in `src/lib/api/envelope.ts` (login tokens, `{ data, meta }` lists, error shape).
4. `/auth/me` must return `{ id, name, email, role, permissions[] }` (`src/lib/auth/dal.ts`).

## Add a module

Copy `src/features/users` (config, schema, `queryOptions` factory, mutations, URL list state, page, form dialog), then:

1. Add its permissions to `src/config/permissions.ts`.
2. Add a nav entry in `src/config/nav.ts` (with `permission`) and labels in `messages/en.json`.
3. Add `src/app/(dashboard)/<module>/page.tsx` that calls `requirePermission(...)` and renders the feature page.
4. Add the feature name to `FEATURES` in `eslint.config.mjs`.

Building blocks to reuse are listed in [docs/COMPONENTS.md](docs/COMPONENTS.md).

## Theme customizer

The palette button (header and auth pages) changes the whole panel live and saves the choice in this browser:

- **Mode**: light / dark / system
- **Colour**: 10 two-colour palettes (brand + second), each with a light and a dark shade
- **Radius**: 0 – 1rem; every `rounded-*` derives from `--radius`
- **Scale**: compact / default / large (root font size)
- **Background glow**: the soft brand aura behind the shell

A head script applies the saved settings before first paint, so nothing flashes. Palettes live in `COLOR_OPTIONS` (`src/lib/theme-settings.ts`); tokens in `src/app/globals.css`. Components use tokens only (`bg-primary`, `text-muted-foreground`, `bg-card`, `rounded-xl`): no hex, `gray-*`, `bg-white` or fixed radii, or they will not follow the customizer. `/components` shows every shared block on one page.
