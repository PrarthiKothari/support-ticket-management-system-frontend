"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, Shield, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DeleteTicketDialog } from "@/components/tickets/delete-ticket-dialog";
import { DeletionRequestedBadge, TicketPriorityBadge } from "@/components/tickets/ticket-badges";
import { TicketDetailDialog } from "@/components/tickets/ticket-detail-dialog";
import { TicketPagination } from "@/components/tickets/ticket-pagination";
import { TicketSummaryCards } from "@/components/tickets/ticket-summary-cards";
import { SortableTableHead, TicketEmptyState } from "@/components/tickets/ticket-table-parts";
import { TicketToolbar, type SortOptionValue } from "@/components/tickets/ticket-toolbar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ApiError } from "@/lib/api/error";
import { formatShortDate } from "@/lib/format";
import { deleteTicket, getAllTickets, getTicketById, updateTicketStatus } from "@/services/ticket.service";
import type { SortOrder, Ticket, TicketCounts, TicketPriority, TicketSortField, TicketStatus } from "@/types/ticket";

const EMPTY_COUNTS: TicketCounts = {
  total: 0,
  open: 0,
  inProgress: 0,
  resolved: 0,
  deleteRequested: 0,
};

const TICKET_STATUSES: TicketStatus[] = ["Open", "In Progress", "Resolved"];

export function AdminDashboard() {
  const router = useRouter();
  const user = useCurrentUser();

  const [tickets, setTickets] = React.useState<Ticket[]>([]);
  const [counts, setCounts] = React.useState<TicketCounts>(EMPTY_COUNTS);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loadedQueryKey, setLoadedQueryKey] = React.useState<string | null>(null);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [updatingStatusId, setUpdatingStatusId] = React.useState<string | null>(null);

  
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<TicketStatus | "ALL">("ALL");
  const [priority, setPriority] = React.useState<TicketPriority | "ALL">("ALL");
  const [deletionRequestsOnly, setDeletionRequestsOnly] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<TicketSortField>("createdAt");
  const [sortOrder, setSortOrder] = React.useState<SortOrder>("DESC");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(5);

  const [viewingTicket, setViewingTicket] = React.useState<Ticket | null>(null);
  const [deletingTicket, setDeletingTicket] = React.useState<Ticket | null>(null);

  React.useEffect(() => {
    if (user === null) {
      toast.info("Sign in required", {
        description: "Please sign in to access the admin dashboard.",
      });
      router.replace("/login");
    } else if (user && user.role !== "ADMIN") {
      toast.error("Access restricted", {
        description: "Only administrators can access the admin dashboard.",
      });
      router.replace("/dashboard");
    }
  }, [user, router]);

  const queryKey =
    user?.role === "ADMIN" ? JSON.stringify({
          search,
          status,
          priority,
          deletionRequestsOnly,
          sortBy,
          sortOrder,
          page,
          limit,
          refreshTick,
        })
      : null;

  React.useEffect(() => {
    if (!user || user.role !== "ADMIN" || !queryKey) return;
    let cancelled = false;

    getAllTickets({
      search,
      status,
      priority,
      deletionRequestsOnly,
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
        if (error instanceof ApiError) {
          if (error.status === 401) {
            router.replace("/login");
          } else if (error.status === 403) {
            router.replace("/dashboard");
          }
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
    deletionRequestsOnly,
    sortBy,
    sortOrder,
    page,
    limit,
    router,
  ]);

  const isLoading = queryKey !== null && loadedQueryKey !== queryKey;
  const hasActiveFilters =
    search.trim().length > 0 ||
    status !== "ALL" ||
    priority !== "ALL" ||
    deletionRequestsOnly;

  function handleResetFilters() {
    setSearch("");
    setStatus("ALL");
    setPriority("ALL");
    setDeletionRequestsOnly(false);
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

  function openTicketDetails(ticket: Ticket) {
    setViewingTicket(ticket);
    void getTicketById(ticket.id)
      .then((fresh) => {
        setViewingTicket((current) =>
          current?.id === fresh.id
            ? { ...fresh, creatorName: fresh.creatorName ?? current.creatorName }
            : current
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

  async function handleStatusChange(ticket: Ticket, nextStatus: TicketStatus) {
    if (ticket.status === nextStatus) return;
    setUpdatingStatusId(ticket.id);
    try {
      const updated = await updateTicketStatus(ticket.id, { status: nextStatus });
      toast.success("Status updated", {
        description: `"${ticket.title}" moved to ${updated.status}.`,
      });
      if (viewingTicket?.id === ticket.id) {
        setViewingTicket({
          ...updated,
          creatorName: updated.creatorName ?? ticket.creatorName,
        });
      }
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update status.";
      toast.error("Update failed", { description: message });
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      }
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleConfirmDelete(ticket: Ticket) {
    try {
      await deleteTicket(ticket.id);
      toast.success("Ticket deleted", {
        description: `"${ticket.title}" has been deleted.`,
      });
      if (viewingTicket?.id === ticket.id) {
        setViewingTicket(null);
      }
      setRefreshTick((prev) => prev + 1);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete ticket.";
      toast.error("Delete failed", { description: message });
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
      }
    }
  }

  if (!user || user.role !== "ADMIN") {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-9 w-64" />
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Admin Ticket Console
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              <Shield className="size-3" />
              Admin
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Review all user tickets, update statuses, and process deletion
            requests.
          </p>
        </div>
      </div>

      <TicketSummaryCards counts={counts} />

      <Card>
        <CardHeader>
          <CardTitle>All Support Tickets</CardTitle>
          <CardDescription>
            Ticket content is read-only for administrators. You can update
            statuses and delete requested tickets.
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
            deletionRequestsOnly={deletionRequestsOnly}
            onDeletionRequestsOnlyChange={(value) => {
              setDeletionRequestsOnly(value);
              setPage(1);
            }}
            deletionRequestsCount={counts.deleteRequested}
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
              emptyTitle="No active tickets"
              emptyDescription="There are currently no active support tickets in the system."
            />
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <SortableTableHead
                      label="Title & User"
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
                      <TableCell className="min-w-52 max-w-xs whitespace-normal">
                        <button
                          type="button"
                          onClick={() => openTicketDetails(ticket)}
                          className="text-left font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {ticket.title}
                        </button>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          Created by {ticket.creatorName ?? "Unknown User"}
                        </p>
                        {ticket.deleteRequested && (
                          <div className="mt-1.5 space-y-1">
                            <DeletionRequestedBadge />
                            {ticket.deleteReason && (
                              <p className="text-xs text-destructive">
                                Reason: {ticket.deleteReason}
                              </p>
                            )}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <Select
                          value={ticket.status}
                          onValueChange={(value) =>
                            void handleStatusChange(
                              ticket,
                              value as TicketStatus
                            )
                          }
                          disabled={updatingStatusId === ticket.id}
                        >
                          <SelectTrigger
                            size="sm"
                            className="w-34"
                            aria-label={`Change status for ${ticket.title}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            {TICKET_STATUSES.map((item) => (
                              <SelectItem key={item} value={item}>
                                {item}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                            variant={
                              ticket.deleteRequested ? "destructive" : "ghost"
                            }
                            size="icon-sm"
                            onClick={() => setDeletingTicket(ticket)}
                            aria-label={`Delete ${ticket.title}`}
                            title="Delete ticket"
                            className={
                              ticket.deleteRequested
                                ? undefined
                                : "text-destructive hover:text-destructive"
                            }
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

      <TicketDetailDialog
        ticket={viewingTicket}
        creatorName={viewingTicket?.creatorName ?? "Unknown User"}
        open={Boolean(viewingTicket)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setViewingTicket(null);
        }}
        extraFooter={
          viewingTicket && (
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Select
                value={viewingTicket.status}
                onValueChange={(value) =>
                  void handleStatusChange(viewingTicket, value as TicketStatus)
                }
                disabled={updatingStatusId === viewingTicket.id}
              >
                <SelectTrigger
                  size="sm"
                  className="w-full sm:w-40"
                  aria-label="Update ticket status"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {TICKET_STATUSES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  const target = viewingTicket;
                  setViewingTicket(null);
                  setDeletingTicket(target);
                }}
              >
                <Trash2 />
                Delete
              </Button>
            </div>
          )
        }
      />

      <DeleteTicketDialog
        ticket={deletingTicket}
        open={Boolean(deletingTicket)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setDeletingTicket(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}