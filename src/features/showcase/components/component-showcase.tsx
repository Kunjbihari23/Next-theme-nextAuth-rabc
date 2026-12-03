"use client";

import { GlobalCard } from "@/components/common/GlobalCard";
import Loader, { Spinner } from "@/components/ui/Loader";
import { GlobalModal } from "@/components/common/GlobalModal";
import { GlobalTable } from "@/components/common/GlobalTable";
import { ModulePageHeader } from "@/components/common/ModulePageHeader";
import CustomConfirmationModal from "@/components/custom/CustomConfirmationModal";
import CustomInput from "@/components/custom/CustomInput";
import { CustomSelectControlled } from "@/components/custom/CustomSelectControlled";
import { CustomToolTip } from "@/components/custom/CustomToolTip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

/**
 * Every shared building block on one page, so a theme change (radius,
 * colour, scale, dark mode) can be checked at a glance.
 */

interface SampleRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Active" | "Pending" | "Blocked";
}

const ROWS: SampleRow[] = [
  {
    id: "1",
    name: "Olivia Martin",
    email: "olivia@example.com",
    role: "Admin",
    status: "Active",
  },
  {
    id: "2",
    name: "Jackson Lee",
    email: "jackson@example.com",
    role: "Editor",
    status: "Pending",
  },
  {
    id: "3",
    name: "Isabella Nguyen",
    email: "isabella@example.com",
    role: "Viewer",
    status: "Active",
  },
  {
    id: "4",
    name: "William Kim",
    email: "will@example.com",
    role: "Editor",
    status: "Blocked",
  },
];

const STATUS_COLOR = {
  Active: "green",
  Pending: "yellow",
  Blocked: "red",
} as const;

const columns: ColumnDef<SampleRow>[] = [
  {
    accessorKey: "name",
    header: "User",
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{row.original.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {row.original.email}
        </p>
      </div>
    ),
  },
  { accessorKey: "role", header: "Role" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge statusColor={STATUS_COLOR[row.original.status]}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    meta: { className: "w-12 text-right" },
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${row.original.name}`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <Eye />
            View
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

interface DemoFormValues {
  name: string;
  email: string;
  role: string;
  notes: string;
}

export function ComponentShowcase() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { control, handleSubmit, setError } = useForm<DemoFormValues>({
    defaultValues: { name: "", email: "", role: "", notes: "" },
  });

  const onSubmit = (values: DemoFormValues) => {
    if (!values.email) {
      setError("email", { message: "Email is required" });
    }
  };

  return (
    <div className="space-y-6">
      <ModulePageHeader
        title="Components"
        subtitle="Shared building blocks. Open the palette in the header to change radius, colour and scale."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus />
            New user
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-2">
        <GlobalCard
          className="mt-0"
          title="Buttons"
          titleClassName="text-base"
          contentClassName="space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button variant="destructive">Delete</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button loading loadingText="Saving...">
              Save
            </Button>
            <Button variant="outline" disabled>
              Disabled
            </Button>
            <Button variant="outline" size="icon" aria-label="Download">
              <Download />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="view" size="sm">
              <Eye />
              View
            </Button>
            <Button variant="edit" size="sm">
              <Pencil />
              Edit
            </Button>
            <Button variant="delete" size="sm">
              <Trash2 />
              Delete
            </Button>
            <Button variant="pdf" size="sm">
              <Download />
              PDF
            </Button>
          </div>
        </GlobalCard>

        <GlobalCard
          className="mt-0"
          title="Badges & feedback"
          titleClassName="text-base"
          contentClassName="space-y-4"
        >
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge statusColor="green">Active</Badge>
            <Badge statusColor="yellow">Pending</Badge>
            <Badge statusColor="red">Blocked</Badge>
            <Badge statusColor="blue">Info</Badge>
            <Badge statusColor="orange">Review</Badge>
            <Badge statusColor="slate">Draft</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CustomToolTip content="Default tooltip">
              <Button variant="outline" size="sm">
                Hover me
              </Button>
            </CustomToolTip>
            <CustomToolTip content="Primary tooltip" variant="primary">
              <Button variant="outline" size="sm">
                Primary tip
              </Button>
            </CustomToolTip>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmOpen(true)}
            >
              Confirm dialog
            </Button>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </GlobalCard>
      </div>

      <GlobalCard
        className="mt-0"
        title="Loaders"
        subtitle="Loader for pages and tables, Spinner for buttons and inline spots. Both follow the theme colours."
        titleClassName="text-base"
        contentClassName="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-2xl bg-muted/40 dark:bg-white/4">
          <Loader variant="inline" size="lg" message="Page" />
        </div>
        <div className="rounded-2xl bg-muted/40 dark:bg-white/4">
          <Loader variant="inline" size="md" message="Table" />
        </div>
        <div className="rounded-2xl bg-muted/40 dark:bg-white/4">
          <Loader variant="inline" size="sm" message="" />
        </div>
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-muted/40 py-6 text-sm text-muted-foreground dark:bg-white/4">
          <div className="flex items-center gap-4 text-primary">
            <Spinner size="1rem" thickness="2px" />
            <Spinner />
            <Spinner size="2rem" thickness="3px" />
          </div>
          Spinner
        </div>
      </GlobalCard>

      <GlobalCard
        className="mt-0"
        title="Form fields"
        titleClassName="text-base"
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <CustomInput
            name="name"
            control={control}
            label="Full name"
            placeholder="Jane Cooper"
          />
          <CustomInput
            name="email"
            control={control}
            label="Email"
            type="email"
            placeholder="jane@example.com"
          />
          <CustomSelectControlled
            name="role"
            control={control}
            label="Role"
            placeholder="Choose a role"
            options={[
              { label: "Admin", value: "admin" },
              { label: "Editor", value: "editor" },
              { label: "Viewer", value: "viewer" },
            ]}
          />
          <CustomInput
            name="notes"
            control={control}
            label="Notes"
            placeholder="Optional"
            isTextArea
            className="sm:col-span-2"
          />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="reset" variant="outline">
              Reset
            </Button>
            <Button type="submit">Submit</Button>
          </div>
        </form>
      </GlobalCard>

      <GlobalCard
        className="mt-0"
        title={`Users (${ROWS.length})`}
        titleClassName="text-base"
        contentClassName="p-0"
      >
        <GlobalTable
          data={ROWS}
          columns={columns}
          totalCount={ROWS.length}
          currentPage={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          showBorder={false}
          maxHeight=""
        />
      </GlobalCard>

      <GlobalModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New user"
        description="Invite someone to this workspace."
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Modal body. Focus is trapped and Esc closes it.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>Send invite</Button>
          </div>
        </div>
      </GlobalModal>

      <CustomConfirmationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
        title="Delete user?"
        contentText="This removes the user and their access. This cannot be undone."
        ConfirmText="Delete"
      />
    </div>
  );
}
