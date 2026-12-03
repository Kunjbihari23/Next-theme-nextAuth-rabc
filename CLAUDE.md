# Admin panel: rules for agents

Read README.md and docs/COMPONENTS.md first. Before creating anything, search docs/COMPONENTS.md and src/components, src/hooks, src/lib; reuse or extend.

- Feature code lives in `src/features/<name>`; routes in `src/app` stay thin (auth check + compose). Features never import each other (ESLint enforces this).
- Lists are built only from the shared pieces: `GlobalFilter`, `GlobalTable`, `TableActions`, `DeleteConfirmDialog` + `useDeleteConfirm`, `lib/table-sort`, `pageSizeOrNull`. A feature gives them config (columns, filters, queries, mutations, messages). Never add a feature-level table, filter bar, pager or confirm modal (no `UsersTable`, `StudentTable`…); extend the shared one with a prop instead. `features/users/components/users-page.tsx` is the reference list page.
- Tokens only reach the server: browser code calls backend paths through `instance` (BFF). Never read or store tokens in JS.
- Every page and route handler calls `requireSession()` or `requirePermission()`. `<Can>` is cosmetic only.
- Server data lives in TanStack Query with keys from `queryOptions` factories; list state (page, size, search, filters, sort) lives in the URL (`useListUrlState`); zustand holds UI state only; forms use react-hook-form + zod factories.
- Every visible string comes from `messages/en.json` via next-intl.
- Theme tokens only: no hex, `gray-*`, `bg-white` or fixed `rounded-[..]` in components.
- React Compiler is on: do not add `useMemo` / `useCallback` in new code.
- Done means `npm run check` passes, plus `npm run test:e2e` for flows you touched.
