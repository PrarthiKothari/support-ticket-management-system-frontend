export type TicketStatus = "Open" | "In Progress" | "Resolved";

export type TicketPriority = "Low" | "Medium" | "High";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  userId: string;
  creatorName?: string;
  deleteRequested: boolean;
  deleteReason: string | null;
  deleteRequestedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketDto {
  title: string;
  description: string;
  priority?: TicketPriority;
}

export interface UpdateTicketDto {
  title?: string;
  description?: string;
  priority?: TicketPriority;
}

export interface UpdateTicketStatusDto {
  status: TicketStatus;
}

export interface RequestDeleteTicketDto {
  reason?: string;
}

export type TicketSortField =
  | "createdAt"
  | "updatedAt"
  | "title"
  | "priority"
  | "status";

export type SortOrder = "ASC" | "DESC";

export interface TicketQueryParams {
  search?: string;
  status?: TicketStatus | "ALL";
  priority?: TicketPriority | "ALL";
  deletionRequestsOnly?: boolean;
  sortBy?: TicketSortField;
  sortOrder?: SortOrder;
  page?: number;
  limit?: number;
}

export interface TicketCounts {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  deleteRequested: number;
}

export interface PaginatedTicketsResponse {
  data: Ticket[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  counts: TicketCounts;
}

