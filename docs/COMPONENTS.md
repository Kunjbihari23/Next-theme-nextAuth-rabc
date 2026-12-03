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
| Confirm (delete, sign out) | `CustomConfirmationModal`                                     |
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
