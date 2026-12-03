# Shared building blocks

Search here before creating anything. Extend with props; never copy a component into a feature.

## Layout and pages

| Need                                   | Use                                                  | Path                                   |
| -------------------------------------- | ---------------------------------------------------- | -------------------------------------- |
| Page title + subtitle + primary action | `ModulePageHeader`                                   | components/common/ModulePageHeader.tsx |
| Card with title / subtitle / expand    | `GlobalCard`                                         | components/common/GlobalCard.tsx       |
| Section with icon, title, actions      | `DetailSection`                                      | components/common/DetailSection.tsx    |
| KPI tile                               | `StatCard` (accents in stat-card-accents.ts)         | components/common/StatCard.tsx         |
| Row of small metrics                   | `MetricBlocks`, `Sparkline`                          | components/common                      |
| Loading / error / empty for a query    | `QueryPageState`                                     | components/common/QueryPageState.tsx   |
| 404 / 403 / error pages                | `StatusPage`, `InlineStatusPage`                     | components/common/StatusPageClient.tsx |
| Breadcrumb                             | `AppBreadcrumb`                                      | components/common/AppBreadcrumb.tsx    |
| ⌘K search                              | `GlobalCommandPalette` + `useCommandPaletteShortcut` | components/common, hooks               |
| Logo / app name                        | `AppLogo`, `appConfig`                               | components/brand, config/app.ts        |

## Lists

| Need                                                           | Use                                                                                         | Path                               |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------- |
| Data table (server paging, sorting, selection, sticky actions) | `GlobalTable`                                                                               | components/common/GlobalTable.tsx  |
| Search + filters toolbar                                       | `GlobalFilter` (`FilterConfig[]`)                                                           | components/common/GlobalFilter.tsx |
| Row actions (edit/delete …)                                    | `createActionsColumn`, `buildViewEditDeleteActions`                                         | components/common/TableActions.tsx |
| Bulk actions                                                   | `GlobalTable` `bulkActions` (renders `TableBulkActionBar`)                                  |                                    |
| Show/hide columns                                              | `ColumnCustomizeMenu` + `useTableColumnVisibility` (register in constants/table-columns.ts) |                                    |
| List state in the URL                                          | `useListUrlState` + parsers                                                                 | hooks/use-list-url-state.ts        |
| Card/list toggle                                               | `ListViewModeToggle`                                                                        | components/common                  |

## Forms

| Need                                      | Use                                                       |
| ----------------------------------------- | --------------------------------------------------------- |
| Text, email, number, textarea, OTP, phone | `CustomInput`                                             |
| Password with show/hide                   | `CustomPasswordInput`                                     |
| Select / multi / searchable               | `CustomSelectControlled`                                  |
| Paged remote select                       | `InfiniteSelect`                                          |
| Date / range / time                       | `CustomDatePicker`, `CustomDateRange`, `CustomTimePicker` |
| File upload                               | `CustomFileInput`                                         |
| Server field errors into the form         | `handleFormErrors` (utils/form-error.ts)                  |

Schemas are factories that take `useTranslations("Validation")`, e.g. `createUserFormSchema(t)`.

## Dialogs and feedback

| Need                       | Use                                                           |
| -------------------------- | ------------------------------------------------------------- |
| Modal                      | `GlobalModal`                                                 |
| Confirm (delete, sign out) | `CustomConfirmationModal` (`typedConfirm="DELETE"` for bulk: user must type it, paste blocked) |
| Tooltip                    | `CustomToolTip`                                               |
| Status badge               | `Badge statusColor` (green, yellow, red, blue, orange, slate) |
| Toasts                     | `toast` from sonner (`AppToaster` is mounted once)            |

## Data and auth

| Need                                          | Use                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| HTTP (browser)                                | `instance` (config/instance/instance.ts), always a backend path; it goes through the BFF |
| Query keys                                    | a `queryOptions` factory per feature (`usersQueries`)                                    |
| Simple POST mutation with toast + form errors | `usePostData`                                                                            |
| Session in client code                        | `useSession()`                                                                           |
| Hide UI without a permission                  | `<Can permission>`, `usePermission()`                                                    |
| Guard a page / route                          | `requireSession()`, `requirePermission()` (lib/auth/dal.ts)                              |
| Dates                                         | `formatAppDate`, `formatAppDateTime` (utils/date-utils.ts)                               |

## Dashboard widgets and charts

Plain SVG/CSS, no chart library. Colours come from theme tokens (`--chart-1…5`, `--success`, `--destructive`). Every card follows Customize theme → **Style** (`glow` / `soft` / `flat`) through `.panel-surface`. All of them appear with sample data in the dashboard's Widget gallery (`features/dashboard/components/widget-gallery.tsx`).

| Component | File | Use for |
|---|---|---|
| `WidgetCard`, `RoundLink`, `IconBadge` | `components/common/WidgetCard.tsx` | Card shell: title, round ↗ link or a control on the right |
| `StatCard` | `components/common/StatCard.tsx` | KPI: icon, value, `delta`, `href`, `footer` |
| `DeltaBadge` | `components/common/DeltaBadge.tsx` | "↑ 12% From last month" (`inverse` when down is good) |
| `PillToggle` | `components/common/PillToggle.tsx` | Small pill segmented control |
| `InsightCard` | `components/common/InsightCard.tsx` | Glowing highlight card with rotating insights |
| `AreaChart` | `components/charts/AreaChart.tsx` | Smooth line/area, multi-series, hover tooltip, `marker`, sparkline (`showAxis={false}`) |
| `BarChart` | `components/charts/BarChart.tsx` | Glow bars, `target` per bar, negatives, values inside |
| `DonutChart` | `components/charts/DonutChart.tsx` | Rounded spaced ring + interactive legend |
| `GaugeChart` | `components/charts/GaugeChart.tsx` | Half-ring progress |
| `MeterBar`, `MeterList` | `components/charts/MeterList.tsx` | Thin/striped progress bars, ranked lists |
| `DotMatrixChart` | `components/charts/DotMatrixChart.tsx` | Dot columns for small dense series |

## Loaders and theme storage

- `Loader` (`components/ui/Loader.tsx`): branded rounded-square trace, for pages, tables and query states. `Spinner` from the same file: ring for buttons, selects and inline spots (Button `loading` uses it). CSS in `globals.css` under "Loaders"; slower with reduced motion.
- Theme config lives in each browser's localStorage: `admin-theme-settings` (colour, style, radius, scale, glow) and `admin-theme-mode` (light/dark/system). The first visit writes the defaults from `DEFAULT_THEME_SETTINGS` / `DEFAULT_THEME_MODE` in `lib/theme-settings.ts`; change them there.

## List pages: shared wiring

Every list page composes these; a feature never builds its own table, filter bar or confirm modal.

| Need | Use |
|---|---|
| URL sort ↔ table sort | `toSortingState(list.sort)` / `fromSortingState(next, MODULE_SORTS)` (`lib/table-sort.ts`) |
| Page size from the pager | `pageSizeOrNull(size)` (`components/common/TablePagination.tsx`) |
| Row delete + bulk delete | `const del = useDeleteConfirm()` → `del.askOne(id, name)` / `<BulkDeleteButton onClick={() => del.askMany(ids)} />` → `<DeleteConfirmDialog target={del.target} … />` (bulk asks to type DELETE) |
