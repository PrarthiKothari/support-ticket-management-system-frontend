"use client";

import { AlertTriangle, ArrowUpDown, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SortOrder, TicketPriority, TicketSortField, TicketStatus } from "@/types/ticket";

export type SortOptionValue = `${TicketSortField}:${SortOrder}`;

interface TicketToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: TicketStatus | "ALL";
  onStatusChange: (value: TicketStatus | "ALL") => void;
  priority: TicketPriority | "ALL";
  onPriorityChange: (value: TicketPriority | "ALL") => void;
  sortValue: SortOptionValue;
  onSortChange: (value: SortOptionValue) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  deletionRequestsOnly?: boolean;
  onDeletionRequestsOnlyChange?: (value: boolean) => void;
  deletionRequestsCount?: number;
}

export function TicketToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sortValue,
  onSortChange,
  onReset,
  hasActiveFilters,
  deletionRequestsOnly,
  onDeletionRequestsOnlyChange,
  deletionRequestsCount,
}: TicketToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative w-full lg:max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search tickets by title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pr-9 pl-9"
          aria-label="Search tickets by title"
        />
        {search && (
          <div className="absolute inset-y-0 right-1.5 z-10 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center">
        <Select
          value={status}
          onValueChange={(value) => onStatusChange(value as TicketStatus | "ALL")}
        >
          <SelectTrigger className="w-full lg:w-38" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="Open">Open</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(value) =>
            onPriorityChange(value as TicketPriority | "ALL")
          }
        >
          <SelectTrigger
            className="w-full lg:w-36"
            aria-label="Filter by priority"
          >
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="ALL">All Priorities</SelectItem>
            <SelectItem value="High">High</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={sortValue}
          onValueChange={(value) => onSortChange(value as SortOptionValue)}
        >
          <SelectTrigger className="w-full lg:w-46" aria-label="Sort tickets">
            <ArrowUpDown className="size-3.5 text-muted-foreground" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="createdAt:DESC">Newest First</SelectItem>
            <SelectItem value="createdAt:ASC">Oldest First</SelectItem>
            <SelectItem value="updatedAt:DESC">Recently Updated</SelectItem>
            <SelectItem value="priority:DESC">Priority: High to Low</SelectItem>
            <SelectItem value="priority:ASC">Priority: Low to High</SelectItem>
            <SelectItem value="status:ASC">Status: Open to Resolved</SelectItem>
            <SelectItem value="title:ASC">Title: A to Z</SelectItem>
            <SelectItem value="title:DESC">Title: Z to A</SelectItem>
          </SelectContent>
        </Select>

        {onDeletionRequestsOnlyChange && (
          <Button
            type="button"
            variant={deletionRequestsOnly ? "destructive" : "outline"}
            size="sm"
            onClick={() => onDeletionRequestsOnlyChange(!deletionRequestsOnly)}
            className="w-full sm:col-span-3 lg:w-auto"
          >
            <AlertTriangle className="size-3.5" />
            Deletion Requests
            {typeof deletionRequestsCount === "number" && (
              <span className="ml-0.5 tabular-nums">
                ({deletionRequestsCount})
              </span>
            )}
          </Button>
        )}

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="w-full sm:col-span-3 lg:w-auto"
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
