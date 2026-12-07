"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteRequestDialog } from "@/components/tickets/delete-request-dialog";
import { DeletionRequestedBadge, TicketPriorityBadge, TicketStatusBadge } from "@/components/tickets/ticket-badges";
import { TicketDetailDialog } from "@/components/tickets/ticket-detail-dialog";
import { TicketFormDialog } from "@/components/tickets/ticket-form-dialog";
import { TicketPagination } from "@/components/tickets/ticket-pagination";
import { TicketSummaryCards } from "@/components/tickets/ticket-summary-cards";
import { SortableTableHead, TicketEmptyState } from "@/components/tickets/ticket-table-parts";
import { TicketToolbar, type SortOptionValue } from "@/components/tickets/ticket-toolbar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ApiError } from "@/lib/api/error";
import { formatShortDate } from "@/lib/format";
import type { TicketFormValues } from "@/lib/validators/ticket";
import { createTicket, getTicketById, getUserTickets, requestTicketDeletion, updateTicket } from "@/services/ticket.service";
import type { SortOrder, Ticket, TicketCounts, TicketPriority, TicketSortField, TicketStatus } from "@/types/ticket";

const EMPTY_COUNTS: TicketCounts = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  deleteRequested: 0,
};

export function UserDashboard() {
  const router = useRouter();
  const user = useCurrentUser();

  const [tickets, setTickets] = React.useState<Ticket[]>([]);
  const [counts, setCounts] = React.useState<TicketCounts>(EMPTY_COUNTS);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loadedQueryKey, setLoadedQueryKey] = React.useState<string | null>(
    null
  );
  const [refreshTick, setRefreshTick] = React.useState(0);

  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<TicketStatus | "ALL">("ALL");
  const [priority, setPriority] = React.useState<TicketPriority | "ALL">("ALL");
  const [sortBy, setSortBy] = React.useState<TicketSortField>("createdAt");
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("DESC");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(5);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTicket, setEditingTicket] = React.useState<Ticket | null>(null);
  const [viewingTicket, setViewingTicket] = React.useState<Ticket | null>(null);
  const [deletingTicket, setDeletingTicket] = React.useState<Ticket | null>(
    null
  );

  React.useEffect(() => {
    if (user === null) {
      toast.info("Sign in required", {
        description: "Please sign in to access your dashboard.",
      });
      router.replace("/login");
    } else if (user && user.role === "ADMIN") {
      router.replace("/admin");
    }
  }, [user, router]);

  const queryKey = user
    ? JSON.stringify({
        userId: user.id,
        search,
        status,
        priority,
        sortBy,
        sortOrder,
        page,
        limit,
        refreshTick,
      })
    : null;

  React.useEffect(() => {
    if (!user || user.role !== "USER" || !queryKey) return;
    let cancelled = false;

    getUserTickets({
      search,
      status,
      priority,
      sortBy,
      sortOrder,
      page,
      limit,
    })
      .then((response) => {
        if (cancelled) return;
        setTickets(response.data);
        setTotal(response.total);
        setTotalPages(response.totalPages);
        setCounts(response.counts);
        if (response.page !== page) {
          setPage(response.page);
        }
        setLoadedQueryKey(queryKey);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof Error ? error.message : "Failed to load tickets.";
        toast.error("Unable to load tickets", { description: message });
        setLoadedQueryKey(queryKey);
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    user,
    queryKey,
    search,
    status,
    priority,
    sortBy,
    sortOrder,
    page,
    limit,
    router,
  ]);

  const isLoading = queryKey !== null && loadedQueryKey !== queryKey;
  const hasActiveFilters =
    search.trim().length > 0 || status !== "ALL" || priority !== "ALL";

  function handleResetFilters() {
    setSearch("");
    setStatus("ALL");
    setPriority("ALL");
    setPage(1);
  }

  function handleSortDropdownChange(value: SortOptionValue) {
    const [field, order] = value.split(":") as [TicketSortField, SortOrder];
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  }

  function handleHeaderSort(field: TicketSortField) {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(field);
      setSortOrder(field === "title" ? "ASC" : "DESC");
    }
    setPage(1);
  }

  function openCreateDialog() {
    setEditingTicket(null);
    setFormOpen(true);
  }

  function openEditDialog(ticket: Ticket) {
    if (ticket.status !== "Open") {
      toast.error("Ticket cannot be edited", {
        description: "Tickets that are In Progress or Resolved cannot be edited.",
      });
      return;
    }
    setEditingTicket(ticket);
    setFormOpen(true);
  }

  function openDeleteRequestDialog(ticket: Ticket) {
    if (ticket.status !== "Open") {
      toast.error("Deletion request not allowed", {
        description:
          "Tickets that are In Progress or Resolved cannot be requested for deletion.",
      });
      return;
    }
    setDeletingTicket(ticket);
  }

  function openTicketDetails(ticket: Ticket) {
    setViewingTicket(ticket);
    void getTicketById(ticket.id)
      .then((fresh) => {
        setViewingTicket((current) =>
          current?.id === fresh.id ? fresh : current
        );
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) {
          toast.error("Session expired", { description: error.message });
          setViewingTicket(null);
          router.replace("/login");
        }
      });
  }

  async function handleFormSubmit(values: TicketFormValues) {
    if (!user) return;
    try {
      if (editingTicket) {
        await updateTicket(editingTicket.id, values);
        toast.success("Ticket updated", {
          description: `"${values.title}" has been updated.`,
        });
      } else {
        await createTicket(values);
        toast.success("Ticket created", {
          description: `"${values.title}" has been submitted with Open status.`,
        });
        setPage(1);
      }
      setFormOpen(false);
      setEditingTicket(null);
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      const description =
        error instanceof ApiError && error.details.length > 1
          ? error.details.join(" • ")
          : error instanceof Error
            ? error.message
            : "Failed to save ticket.";
      toast.error("Action failed", { description });
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      }
    }
  }

  async function handleConfirmDeleteRequest(ticket: Ticket, reason?: string) {
    if (!user) return;
    try {
      const result = await requestTicketDeletion(ticket.id, { reason });
      toast.success("Deletion request sent", {
        description: result.message,
      });
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      const description =
        error instanceof ApiError && error.details.length > 1
          ? error.details.join(" • ")
          : error instanceof Error
            ? error.message
            : "Unable to send deletion request.";
      toast.error("Request failed", { description });
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      }
    }
  }

  if (!user || user.role !== "USER") {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-9 w-36" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-4xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-4xl" />
      </main>
    );
  }

  const sortValue: SortOptionValue = `${sortBy}:${sortOrder}`;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            My Support Tickets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back, {user.name}. Create, track, and manage your support
            requests.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreateDialog}
          className="w-full sm:w-auto"
        >
          <Plus />
          Create Ticket
        </Button>
      </div>

      <TicketSummaryCards counts={counts} />

      <Card>
        <CardHeader>
          <CardTitle>Tickets</CardTitle>
          <CardDescription>
            View, edit, or request deletion for tickets you have submitted.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <TicketToolbar
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            status={status}
            onStatusChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            priority={priority}
            onPriorityChange={(value) => {
              setPriority(value);
              setPage(1);
            }}
            sortValue={sortValue}
            onSortChange={handleSortDropdownChange}
            onReset={handleResetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {isLoading ? (
            <div className="space-y-3 py-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-16 w-full rounded-2xl" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <TicketEmptyState
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
              emptyTitle="No tickets yet"
              emptyDescription="You haven't created any support tickets. Submit your first issue to get help."
              emptyAction={
                <Button
                  type="button"
                  size="sm"
                  onClick={openCreateDialog}
                  className="mt-4"
                >
                  <Plus />
                  Create your first ticket
                </Button>
              }
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableTableHead
                      label="Title"
                      field="title"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleHeaderSort}
                    />
                    <SortableTableHead
                      label="Status"
                      field="status"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleHeaderSort}
                    />
                    <SortableTableHead
                      label="Priority"
                      field="priority"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleHeaderSort}
                    />
                    <SortableTableHead
                      label="Created"
                      field="createdAt"
                      sortBy={sortBy}
                      sortOrder={sortOrder}
                      onSort={handleHeaderSort}
                    />
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="min-w-48 max-w-xs whitespace-normal">
                        <button
                          type="button"
                          onClick={() => openTicketDetails(ticket)}
                          className="text-left font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {ticket.title}
                        </button>
                        {ticket.deleteRequested && (
                          <div className="mt-1">
                            <DeletionRequestedBadge />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <TicketStatusBadge status={ticket.status} />
                      </TableCell>
                      <TableCell>
                        <TicketPriorityBadge priority={ticket.priority} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatShortDate(ticket.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openTicketDetails(ticket)}
                            aria-label={`View ${ticket.title}`}
                            title="View details"
                          >
                            <Eye />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditDialog(ticket)}
                            disabled={ticket.status !== "Open"}
                            aria-label={`Edit ${ticket.title}`}
                            title={
                              ticket.status !== "Open"
                                ? "Only Open tickets can be edited"
                                : "Edit ticket"
                            }
                          >
                            <Pencil />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openDeleteRequestDialog(ticket)}
                            disabled={
                              ticket.status !== "Open" || ticket.deleteRequested
                            }
                            aria-label={`Request deletion for ${ticket.title}`}
                            title={
                              ticket.deleteRequested
                                ? "Deletion already requested"
                                : ticket.status !== "Open"
                                  ? "Only Open tickets can be requested for deletion"
                                  : "Request deletion"
                            }
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <TicketPagination
                page={page}
                totalPages={totalPages}
                totalItems={total}
                limit={limit}
                onPageChange={setPage}
                onLimitChange={(nextLimit) => {
                  setLimit(nextLimit);
                  setPage(1);
                }}
              />
            </>
          )}
        </CardContent>
      </Card>

      <TicketFormDialog
        open={formOpen}
        onOpenChange={(nextOpen) => {
          setFormOpen(nextOpen);
          if (!nextOpen) setEditingTicket(null);
        }}
        ticket={editingTicket}
        onSubmit={handleFormSubmit}
      />

      <TicketDetailDialog
        ticket={viewingTicket}
        creatorName={user.name}
        open={Boolean(viewingTicket)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setViewingTicket(null);
        }}
        onEdit={openEditDialog}
        onRequestDelete={openDeleteRequestDialog}
      />

      <DeleteRequestDialog
        ticket={deletingTicket}
        open={Boolean(deletingTicket)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDeletingTicket(null);
        }}
        onConfirm={handleConfirmDeleteRequest}
      />
    </main>
  );
}
