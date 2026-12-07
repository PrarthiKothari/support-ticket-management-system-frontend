import { Inbox, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { TableHead } from "@/components/ui/table";
import { SortIndicator } from "@/components/tickets/sort-indicator";
import type { SortOrder, TicketSortField } from "@/types/ticket";

interface SortableTableHeadProps {
  label: string;
  field: TicketSortField;
  sortBy: TicketSortField;
  sortOrder: SortOrder;
  onSort: (field: TicketSortField) => void;
}

export function SortableTableHead({
  label,
  field,
  sortBy,
  sortOrder,
  onSort,
}: SortableTableHeadProps) {
  return (
    <TableHead>
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1.5 font-medium hover:text-primary"
      >
        {label}
        <SortIndicator active={sortBy === field} order={sortOrder} />
      </button>
    </TableHead>
  );
}

interface TicketEmptyStateProps {
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}

export function TicketEmptyState({
  hasActiveFilters,
  onResetFilters,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: TicketEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed px-4 py-12 text-center">
      {hasActiveFilters ? (
        <>
          <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <SearchX className="size-5" />
          </div>
          <h3 className="font-heading text-base font-medium">
            No matching tickets
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Try adjusting your search query or clearing your active filters.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-4"
          >
            Reset filters
          </Button>
        </>
      ) : (
        <>
          <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Inbox className="size-5" />
          </div>
          <h3 className="font-heading text-base font-medium">{emptyTitle}</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {emptyDescription}
          </p>
          {emptyAction}
        </>
      )}
    </div>
  );
}

