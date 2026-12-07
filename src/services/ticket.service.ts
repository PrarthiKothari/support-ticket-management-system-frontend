import api from "@/lib/api/client";
import { executeApiRequest } from "@/lib/api/error";
import type { CreateTicketDto, PaginatedTicketsResponse, RequestDeleteTicketDto, Ticket, TicketPriority, TicketQueryParams, TicketStatus, UpdateTicketDto, UpdateTicketStatusDto } from "@/types/ticket";

interface BackendTicketsPageResponse {
  data?: unknown[];
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
  statusCounts?: {
    Open?: number;
    "In Progress"?: number;
    Resolved?: number;
  };
}

const PRIORITY_RANK: Record<TicketPriority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

const STATUS_RANK: Record<TicketStatus, number> = {
  Open: 1,
  "In Progress": 2,
  Resolved: 3,
};

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function normalizeTicket(
  raw: unknown,
  userNamesById?: Map<string, string>
): Ticket {
  const item = raw as Record<string, unknown>;
  const userId = String(item.userId ?? "");
  const nestedUser =
    item.user && typeof item.user === "object"
      ? (item.user as Record<string, unknown>)
      : null;
  const creatorName =
    asNullableString(nestedUser?.name) ??
    asNullableString(item.creatorName) ??
    userNamesById?.get(userId) ??
    undefined;

  return {
    id: String(item.id ?? ""),
    title: String(item.title ?? ""),
    description: String(item.description ?? ""),
    status: item.status as TicketStatus,
    priority: item.priority as TicketPriority,
    userId,
    creatorName,
    deleteRequested: Boolean(item.deleteRequested),
    deleteReason: asNullableString(item.deleteReason),
    deleteRequestedAt: asNullableString(item.deleteRequestedAt),
    deletedAt: asNullableString(item.deletedAt),
    createdAt: String(item.createdAt ?? ""),
    updatedAt: String(item.updatedAt ?? ""),
  };
}

function buildTicketQuery(params: TicketQueryParams) {
  const trimmedSearch = params.search?.trim();
  return {
    page: params.page ?? 1,
    limit: params.limit ?? 5,
    sortBy: params.sortBy ?? "createdAt",
    sortOrder: params.sortOrder ?? "DESC",
    ...(params.status && params.status !== "ALL"
      ? { status: params.status }
      : {}),
    ...(params.priority && params.priority !== "ALL"
      ? { priority: params.priority }
      : {}),
    ...(trimmedSearch ? { search: trimmedSearch } : {}),
  };
}

function mapPaginatedResponse(
  raw: BackendTicketsPageResponse | undefined,
  deleteRequestedCount = 0,
  userNamesById?: Map<string, string>
): PaginatedTicketsResponse {
  const data = Array.isArray(raw?.data)
    ? raw.data.map((item) => normalizeTicket(item, userNamesById))
    : [];
  const open = raw?.statusCounts?.Open ?? 0;
  const inProgress = raw?.statusCounts?.["In Progress"] ?? 0;
  const resolved = raw?.statusCounts?.Resolved ?? 0;

  return {
    data,
    total: raw?.meta?.total ?? data.length,
    page: Math.max(1, raw?.meta?.page ?? 1),
    limit: Math.max(1, raw?.meta?.limit ?? 5),
    totalPages: Math.max(1, raw?.meta?.totalPages ?? 1),
    counts: {
      total: open + inProgress + resolved,
      open,
      inProgress,
      resolved,
      deleteRequested: deleteRequestedCount,
    },
  };
}

function filterSortPaginateTickets(
  tickets: Ticket[],
  params: TicketQueryParams
): Omit<PaginatedTicketsResponse, "counts"> {
  const search = params.search?.trim().toLowerCase() ?? "";
  const status = params.status ?? "ALL";
  const priority = params.priority ?? "ALL";
  const sortBy = params.sortBy ?? "createdAt";
  const sortOrder = params.sortOrder ?? "DESC";
  const limit = Math.max(1, params.limit ?? 5);

  const filtered = tickets.filter((ticket) => {
    if (search && !ticket.title.toLowerCase().includes(search)) return false;
    if (status !== "ALL" && ticket.status !== status) return false;
    if (priority !== "ALL" && ticket.priority !== priority) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (sortBy === "title") {
      comparison = a.title.localeCompare(b.title);
    } else if (sortBy === "priority") {
      comparison = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    } else if (sortBy === "status") {
      comparison = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    } else if (sortBy === "updatedAt") {
      comparison =
        new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
    } else {
      comparison =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    return sortOrder === "ASC" ? comparison : -comparison;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (page - 1) * limit;

  return {
    data: sorted.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getUserTickets(
  params: TicketQueryParams
): Promise<PaginatedTicketsResponse> {
  const result = await executeApiRequest(
    () => api.GET("/tickets", { params: { query: buildTicketQuery(params) } }),
    "Failed to load tickets."
  );

  const body = result.data as unknown as BackendTicketsPageResponse | undefined;
  return mapPaginatedResponse(body);
}

export async function getTicketById(ticketId: string): Promise<Ticket> {
  const result = await executeApiRequest(
    () => api.GET("/tickets/{id}", { params: { path: { id: ticketId } } }),
    "Failed to load ticket details."
  );

  if (!result.data) {
    throw new Error("Ticket details were not returned by the server.");
  }

  return normalizeTicket(result.data);
}

export async function createTicket(payload: CreateTicketDto): Promise<Ticket> {
  const result = await executeApiRequest(
    () =>
      api.POST("/tickets", {
        body: {
          title: payload.title.trim(),
          description: payload.description.trim(),
          priority: payload.priority ?? "Medium",
        },
      }),
    "Failed to create ticket."
  );

  if (!result.data) {
    throw new Error("Created ticket was not returned by the server.");
  }

  return normalizeTicket(result.data);
}

export async function updateTicket(
  ticketId: string,
  payload: UpdateTicketDto
): Promise<Ticket> {
  const result = await executeApiRequest(
    () =>
      api.PATCH("/tickets/{id}", {
        params: { path: { id: ticketId } },
        body: {
          ...(payload.title !== undefined
            ? { title: payload.title.trim() }
            : {}),
          ...(payload.description !== undefined
            ? { description: payload.description.trim() }
            : {}),
          ...(payload.priority !== undefined
            ? { priority: payload.priority }
            : {}),
        },
      }),
    "Failed to update ticket."
  );

  if (!result.data) {
    throw new Error("Updated ticket was not returned by the server.");
  }

  return normalizeTicket(result.data);
}

export async function requestTicketDeletion(
  ticketId: string,
  payload: RequestDeleteTicketDto
): Promise<{ message: string; ticket?: Ticket }> {
  const trimmedReason = payload.reason?.trim();
  const result = await executeApiRequest(
    () =>
      api.POST("/tickets/{id}/request-delete", {
        params: { path: { id: ticketId } },
        body: trimmedReason ? { reason: trimmedReason } : {},
      }),
    "Unable to submit deletion request."
  );

  const body = result.data as unknown as
    | { message?: string; ticket?: unknown }
    | undefined;
  return {
    message: body?.message ?? "Delete request submitted to admin",
    ticket: body?.ticket ? normalizeTicket(body.ticket) : undefined,
  };
}

export async function getAllTickets(
  params: TicketQueryParams
): Promise<PaginatedTicketsResponse> {
  const [adminResult, deleteRequestsResult, usersResult] = await Promise.all([
    executeApiRequest(
      () =>
        api.GET("/tickets/admin", {
          params: { query: buildTicketQuery(params) },
        }),
      "Failed to load tickets."
    ),
    executeApiRequest(
      () => api.GET("/tickets/delete-requests"),
      "Failed to load deletion requests."
    ),
    api.GET("/users").catch(() => null),
  ]);

  const userNamesById = new Map<string, string>();
  if (usersResult && Array.isArray(usersResult.data)) {
    for (const user of usersResult.data) {
      if (user.id && user.name) {
        userNamesById.set(user.id, user.name);
      }
    }
  }

  const deleteRequests = Array.isArray(deleteRequestsResult.data)
    ? deleteRequestsResult.data.map((item) =>
        normalizeTicket(item, userNamesById)
      )
    : [];

  const adminBody = adminResult.data as unknown as
    | BackendTicketsPageResponse
    | undefined;
  const adminPage = mapPaginatedResponse(
    adminBody,
    deleteRequests.length,
    userNamesById
  );

  if (params.deletionRequestsOnly) {
    const filteredPage = filterSortPaginateTickets(deleteRequests, params);
    return {
      ...filteredPage,
      counts: adminPage.counts,
    };
  }

  return adminPage;
}

export async function updateTicketStatus(
  ticketId: string,
  payload: UpdateTicketStatusDto
): Promise<Ticket> {
  const result = await executeApiRequest(
    () =>
      api.PATCH("/tickets/{id}/status", {
        params: { path: { id: ticketId } },
        body: { status: payload.status },
      }),
    "Failed to update ticket status."
  );

  if (!result.data) {
    throw new Error("Updated ticket was not returned by the server.");
  }

  return normalizeTicket(result.data);
}

export async function deleteTicket(
  ticketId: string
): Promise<{ message: string }> {
  await executeApiRequest(
    () =>
      api.DELETE("/tickets/{id}", {
        params: { path: { id: ticketId } },
      }),
    "Failed to delete ticket."
  );

  return { message: "Ticket deleted successfully." };
}
