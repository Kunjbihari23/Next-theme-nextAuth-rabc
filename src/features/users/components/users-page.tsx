"use client";

import { Can } from "@/components/auth/can";
import { ColumnCustomizeMenu } from "@/components/common/ColumnCustomizeMenu";
import { GlobalFilter } from "@/components/common/GlobalFilter";
import { GlobalTable } from "@/components/common/GlobalTable";
import { DEFAULT_PAGE_SIZE_OPTIONS } from "@/components/common/TablePagination";
import { ModulePageHeader } from "@/components/common/ModulePageHeader";
import {
  buildViewEditDeleteActions,
  createActionsColumn,
} from "@/components/common/TableActions";
import type { FilterConfig } from "@/components/common/type";
import CustomConfirmationModal from "@/components/custom/CustomConfirmationModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDeleteUsers } from "@/features/users/api/users.mutations";
import { usersQueries } from "@/features/users/api/users.queries";
import { UserFormDialog } from "@/features/users/components/user-form-dialog";
import {
  USER_ROLES,
  USER_STATUSES,
  USER_STATUS_COLOR,
  usersPermissions,
} from "@/features/users/config";
import {
  USERS_SORTS,
  useUsersListState,
} from "@/features/users/hooks/use-users-list-state";
import type { User } from "@/features/users/schemas/users.schema";
import { usePermission } from "@/hooks/use-permission";
import { searchParser } from "@/hooks/use-list-url-state";
import { useTableColumnVisibility } from "@/store/useTableColumnsStore";
import { formatAppDate } from "@/utils/date-utils";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { Plus, Trash2, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

type DeleteTarget = { ids: string[]; name?: string };

export function UsersPage() {
  const t = useTranslations("Users");
  const tCommon = useTranslations("Common");
  const [list, setList] = useUsersListState();
  const canUpdate = usePermission(usersPermissions.update);
  const canDelete = usePermission(usersPermissions.delete);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

  const query = useQuery(
    usersQueries.list({
      page: list.page,
      pageSize: list.limit,
      q: list.q.trim() || undefined,
      role: list.role ?? undefined,
      status: list.status ?? undefined,
      sort: list.sort,
    }),
  );
  const rows = query.data?.data ?? [];
  const total = query.data?.meta.total ?? 0;

  const remove = useDeleteUsers({
    successMessage:
      deleteTarget && deleteTarget.ids.length > 1
        ? t("bulkDeleted", { count: deleteTarget.ids.length })
        : t("deleted"),
    onSuccess: () => {
      setDeleteTarget(null);
      setRowSelection({});
    },
  });

  const openForm = (user: User | null) => {
    setEditing(user);
    setFormOpen(true);
  };

  const [sortField, sortDir] = list.sort.split(".");
  const sorting: SortingState = [{ id: sortField, desc: sortDir === "desc" }];
  const onSortingChange = (next: SortingState) => {
    const first = next[0];
    const value = first ? `${first.id}.${first.desc ? "desc" : "asc"}` : null;
    setList({
      sort: USERS_SORTS.find((s) => s === value) ?? null,
      page: 1,
    });
  };

  const filters: FilterConfig[] = [
    {
      type: "search",
      key: "q",
      placeholder: t("search"),
      value: list.q,
      onChange: (v) => {
        const q = String(v ?? "");
        if (q !== list.q) setList({ q: searchParser.parse(q), page: 1 });
      },
    },
    {
      type: "select",
      key: "role",
      placeholder: t("allRoles"),
      value: list.role,
      options: USER_ROLES.map((r) => ({ label: t(`roles.${r}`), value: r })),
      onChange: (v) =>
        setList({ role: USER_ROLES.find((r) => r === v) ?? null, page: 1 }),
    },
    {
      type: "select",
      key: "status",
      placeholder: t("allStatuses"),
      value: list.status,
      options: USER_STATUSES.map((s) => ({
        label: t(`statuses.${s}`),
        value: s,
      })),
      onChange: (v) =>
        setList({
          status: USER_STATUSES.find((s) => s === v) ?? null,
          page: 1,
        }),
    },
  ];

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: t("name"),
      enableSorting: true,
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.email}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: t("role"),
      enableSorting: true,
      cell: ({ row }) => t(`roles.${row.original.role}`),
    },
    {
      accessorKey: "status",
      header: t("status"),
      enableSorting: true,
      cell: ({ row }) => (
        <Badge statusColor={USER_STATUS_COLOR[row.original.status]}>
          {t(`statuses.${row.original.status}`)}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: t("joined"),
      enableSorting: true,
      cell: ({ row }) => formatAppDate(row.original.createdAt),
    },
    createActionsColumn<User>(
      (row) =>
        buildViewEditDeleteActions({
          row,
          canView: false,
          canEdit: canUpdate,
          canDelete,
          labels: {
            view: tCommon("view"),
            edit: tCommon("edit"),
            delete: tCommon("delete"),
          },
          onView: () => undefined,
          onEdit: openForm,
          onDelete: (user) =>
            setDeleteTarget({ ids: [user.id], name: user.name }),
          getRowId: (user) => user.id,
          deletingId: remove.isPending ? deleteTarget?.ids[0] : null,
        }),
      { header: t("actions") },
    ),
  ];

  const columnVisibility = useTableColumnVisibility("users");

  return (
    <div className="space-y-5">
      <ModulePageHeader
        title={query.data ? `${t("title")} (${total})` : t("title")}
        subtitle={t("subtitle")}
        icon={<Users />}
        actions={
          <Can permission={usersPermissions.create}>
            <Button onClick={() => openForm(null)}>
              <Plus />
              {t("add")}
            </Button>
          </Can>
        }
      />

      <GlobalFilter
        filters={filters}
        surface="flat"
        onClearAll={() =>
          setList({ q: null, role: null, status: null, page: 1 })
        }
        trailing={<ColumnCustomizeMenu table="users" columns={columns} />}
      />

      <GlobalTable
        data={rows}
        columns={columns}
        totalCount={total}
        currentPage={list.page}
        pageSize={list.limit}
        onPageChange={(page) => setList({ page })}
        onPageSizeChange={(limit) =>
          setList({ limit: limitOrNull(limit), page: 1 })
        }
        loading={query.isPending}
        isRefreshing={query.isFetching && !query.isPending}
        sorting={sorting}
        onSortingChange={onSortingChange}
        manualSorting
        columnVisibility={columnVisibility}
        getRowId={(user) => user.id}
        enableRowSelection={canDelete}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        actionsFixed
        maxHeight=""
        bulkActions={({ selectedIds }) => (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteTarget({ ids: selectedIds })}
          >
            <Trash2 />
            {tCommon("delete")}
          </Button>
        )}
      />

      <UserFormDialog
        open={formOpen}
        user={editing}
        onClose={() => setFormOpen(false)}
      />

      <CustomConfirmationModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && remove.mutate(deleteTarget.ids)}
        title={
          deleteTarget?.name
            ? t("deleteTitle", { name: deleteTarget.name })
            : t("bulkDeleteTitle", { count: deleteTarget?.ids.length ?? 0 })
        }
        contentText={t("deleteDescription")}
        ConfirmText={tCommon("delete")}
        loading={remove.isPending}
      />
    </div>
  );
}

const limitOrNull = (n: number) =>
  DEFAULT_PAGE_SIZE_OPTIONS.find((s) => s === n) ?? null;
