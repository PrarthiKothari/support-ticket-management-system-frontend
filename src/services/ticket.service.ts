import type {
  CreateTicketDto,
  PaginatedTicketsResponse,
  RequestDeleteTicketDto,
  Ticket,
  TicketCounts,
  TicketPriority,
  TicketQueryParams,
  TicketStatus,
  UpdateTicketDto,
  UpdateTicketStatusDto,
} from "@/types/ticket";

const MOCK_TICKETS_STORAGE_KEY = "stms_mock_tickets";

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

const DEFAULT_SEED_TICKETS: Ticket[] = [
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000001",
    title: "Cannot connect to office VPN",
    description:
      "Getting a connection timeout error when logging into the VPN from home after the latest OS update.",
    status: "Open",
    priority: "High",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: "2026-12-01T10:15:00.000Z",
    updatedAt: "2026-12-01T10:15:00.000Z",
  },
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000002",
    title: "Request access to billing analytics dashboard",
    description:
      "Need read-only access to the monthly billing metrics view for Q4 reconciliation.",
    status: "In Progress",
    priority: "Medium",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: "2026-12-02T14:30:00.000Z",
    updatedAt: "2026-12-03T09:20:00.000Z",
  },
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000003",
    title: "Email signature formatting broken on Outlook",
    description:
      "Company logo appears stretched in Outlook desktop client when replying to external threads.",
    status: "Resolved",
    priority: "Low",
    userId: "550e8400-e29b-41d4-a716-446655440001",
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: "2026-11-28T08:45:00.000Z",
    updatedAt: "2026-11-30T16:00:00.000Z",
  },
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000004",
    title: "SSO login loop on staging portal",
    description:
      "Signing in through Google Workspace redirects back to the login screen continuously.",
    status: "Open",
    priority: "High",
    userId: "550e8400-e29b-41d4-a716-446655440002",
    deleteRequested: true,
    deleteReason: "Duplicate ticket created by mistake",
    deleteRequestedAt: "2026-12-04T11:00:00.000Z",
    deletedAt: null,
    createdAt: "2026-12-04T10:50:00.000Z",
    updatedAt: "2026-12-04T11:00:00.000Z",
  },
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000005",
    title: "Two-factor SMS codes delayed over 5 minutes",
    description:
      "Verification SMS messages arrive after the 5-minute expiration window during morning peak hours.",
    status: "In Progress",
    priority: "High",
    userId: "550e8400-e29b-41d4-a716-446655440002",
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: "2026-12-05T08:15:00.000Z",
    updatedAt: "2026-12-05T10:30:00.000Z",
  },
  {
    id: "7a1d0f20-4c9a-4f10-8f01-000000000006",
    title: "Update onboarding checklist PDF link",
    description:
      "The link on the internal help page still points to the 2025 onboarding PDF.",
    status: "Resolved",
    priority: "Low",
    userId: "550e8400-e29b-41d4-a716-446655440003",
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: "2026-11-25T12:00:00.000Z",
    updatedAt: "2026-11-26T09:10:00.000Z",
  },
];

function getStoredTickets(): Ticket[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_TICKETS_STORAGE_KEY);
    if (!raw) {
      saveStoredTickets(DEFAULT_SEED_TICKETS);
      return DEFAULT_SEED_TICKETS;
    }
    return JSON.parse(raw) as Ticket[];
  } catch {
    return DEFAULT_SEED_TICKETS;
  }
}

function saveStoredTickets(tickets: Ticket[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MOCK_TICKETS_STORAGE_KEY, JSON.stringify(tickets));
}

function computeCounts(tickets: Ticket[]): TicketCounts {
  return tickets.reduce<TicketCounts>(
    (acc, ticket) => {
      acc.total += 1;
      if (ticket.status === "Open") acc.open += 1;
      else if (ticket.status === "In Progress") acc.inProgress += 1;
      else if (ticket.status === "Resolved") acc.resolved += 1;
      if (ticket.deleteRequested) acc.deleteRequested += 1;
      return acc;
    },
    { total: 0, open: 0, inProgress: 0, resolved: 0, deleteRequested: 0 }
  );
}

function queryTicketsList(
  sourceTickets: Ticket[],
  params: TicketQueryParams
): PaginatedTicketsResponse {
  const counts = computeCounts(sourceTickets);
  const search = params.search?.trim().toLowerCase() ?? "";
  const status = params.status ?? "ALL";
  const priority = params.priority ?? "ALL";
  const sortBy = params.sortBy ?? "createdAt";
  const sortOrder = params.sortOrder ?? "desc";
  const limit = Math.max(1, params.limit ?? 5);

  const filtered = sourceTickets.filter((ticket) => {
    if (search && !ticket.title.toLowerCase().includes(search)) {
      return false;
    }
    if (status !== "ALL" && ticket.status !== status) {
      return false;
    }
    if (priority !== "ALL" && ticket.priority !== priority) {
      return false;
    }
    if (params.deletionRequestsOnly && !ticket.deleteRequested) {
      return false;
    }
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
    return sortOrder === "asc" ? comparison : -comparison;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const startIndex = (safePage - 1) * limit;
  const data = sorted.slice(startIndex, startIndex + limit);

  return {
    data,
    total,
    page: safePage,
    limit,
    totalPages,
    counts,
  };
}

/**
 * Fetches paginated, filtered, and sorted tickets owned by the given user.
 * Frontend-only mode; replace with GET /tickets later.
 */
export async function getUserTickets(
  userId: string,
  params: TicketQueryParams
): Promise<PaginatedTicketsResponse> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const ownedTickets = getStoredTickets().filter(
    (ticket) => ticket.userId === userId && ticket.deletedAt === null
  );
  return queryTicketsList(ownedTickets, params);
}

/**
 * Creates a new ticket for the given user with default status "Open".
 * Frontend-only mode; replace with POST /tickets later.
 */
export async function createTicket(
  userId: string,
  payload: CreateTicketDto
): Promise<Ticket> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const now = new Date().toISOString();
  const newTicket: Ticket = {
    id: crypto.randomUUID(),
    title: payload.title.trim(),
    description: payload.description.trim(),
    status: "Open",
    priority: payload.priority ?? "Medium",
    userId,
    deleteRequested: false,
    deleteReason: null,
    deleteRequestedAt: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  const existing = getStoredTickets();
  saveStoredTickets([newTicket, ...existing]);
  return newTicket;
}

/**
 * Updates an existing ticket owned by the user.
 * Frontend-only mode; replace with PATCH /tickets/:id later.
 */
export async function updateTicket(
  userId: string,
  ticketId: string,
  payload: UpdateTicketDto
): Promise<Ticket> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const tickets = getStoredTickets();
  const index = tickets.findIndex(
    (ticket) =>
      ticket.id === ticketId &&
      ticket.userId === userId &&
      ticket.deletedAt === null
  );

  if (index === -1) {
    throw new Error("Ticket not found or you do not have permission to edit it.");
  }

  const current = tickets[index];
  const updated: Ticket = {
    ...current,
    title: payload.title !== undefined ? payload.title.trim() : current.title,
    description:
      payload.description !== undefined
        ? payload.description.trim()
        : current.description,
    priority: payload.priority ?? current.priority,
    updatedAt: new Date().toISOString(),
  };

  const nextTickets = [...tickets];
  nextTickets[index] = updated;
  saveStoredTickets(nextTickets);
  return updated;
}

/**
 * Marks a user's ticket as having a deletion request for admin review.
 * Frontend-only mode; replace with POST /tickets/:id/delete-request later.
 */
export async function requestTicketDeletion(
  userId: string,
  ticketId: string,
  payload: RequestDeleteTicketDto
): Promise<Ticket> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const tickets = getStoredTickets();
  const index = tickets.findIndex(
    (ticket) =>
      ticket.id === ticketId &&
      ticket.userId === userId &&
      ticket.deletedAt === null
  );

  if (index === -1) {
    throw new Error("Ticket not found.");
  }

  const current = tickets[index];
  if (current.deleteRequested) {
    throw new Error("Deletion has already been requested for this ticket.");
  }

  const now = new Date().toISOString();
  const updated: Ticket = {
    ...current,
    deleteRequested: true,
    deleteReason: payload.reason?.trim() ? payload.reason.trim() : null,
    deleteRequestedAt: now,
    updatedAt: now,
  };

  const nextTickets = [...tickets];
  nextTickets[index] = updated;
  saveStoredTickets(nextTickets);
  return updated;
}

/**
 * Fetches paginated, filtered, and sorted tickets across all users (Admin).
 * Frontend-only mode; replace with GET /tickets later.
 */
export async function getAllTickets(
  params: TicketQueryParams
): Promise<PaginatedTicketsResponse> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const activeTickets = getStoredTickets().filter(
    (ticket) => ticket.deletedAt === null
  );
  return queryTicketsList(activeTickets, params);
}

/**
 * Updates a ticket's status (Admin only).
 * Frontend-only mode; replace with PATCH /tickets/:id/status later.
 */
export async function updateTicketStatus(
  ticketId: string,
  payload: UpdateTicketStatusDto
): Promise<Ticket> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const tickets = getStoredTickets();
  const index = tickets.findIndex(
    (ticket) => ticket.id === ticketId && ticket.deletedAt === null
  );

  if (index === -1) {
    throw new Error("Ticket not found.");
  }

  const updated: Ticket = {
    ...tickets[index],
    status: payload.status,
    updatedAt: new Date().toISOString(),
  };

  const nextTickets = [...tickets];
  nextTickets[index] = updated;
  saveStoredTickets(nextTickets);
  return updated;
}

/**
 * Soft-deletes a ticket (Admin only).
 * Frontend-only mode; replace with DELETE /tickets/:id later.
 */
export async function softDeleteTicket(ticketId: string): Promise<Ticket> {
  await new Promise((resolve) => setTimeout(resolve, 250));
  const tickets = getStoredTickets();
  const index = tickets.findIndex(
    (ticket) => ticket.id === ticketId && ticket.deletedAt === null
  );

  if (index === -1) {
    throw new Error("Ticket not found or already deleted.");
  }

  const now = new Date().toISOString();
  const updated: Ticket = {
    ...tickets[index],
    deletedAt: now,
    updatedAt: now,
  };

  const nextTickets = [...tickets];
  nextTickets[index] = updated;
  saveStoredTickets(nextTickets);
  return updated;
}

