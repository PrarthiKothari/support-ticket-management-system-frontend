import { AlertTriangle, ArrowDown, ArrowUp, CheckCircle2, CircleDot, Clock, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TicketPriority, TicketStatus } from "@/types/ticket";

const STATUS_CONFIG: Record<TicketStatus, {
    icon: typeof CircleDot;
    className: string;
  }
> = {
  "Open": {
    icon: CircleDot,
    className:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  "In Progress": {
    icon: Clock,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  "Resolved": {
    icon: CheckCircle2,
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
};

const PRIORITY_CONFIG: Record<TicketPriority, {
  icon: typeof ArrowUp;
  className: string;
}> = {
  "Low": {
    icon: ArrowDown,
    className: "border-border bg-muted text-muted-foreground",
  },
  "Medium": {
    icon: Minus,
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  "High": {
    icon: ArrowUp,
    className:
      "border-destructive/25 bg-destructive/10 text-destructive",
  },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { icon: Icon, className } = STATUS_CONFIG[status];
  return (
    <Badge variant="outline" className={className}>
      <Icon className="size-3" />
      <span>{status}</span>
    </Badge>
  );
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  const { icon: Icon, className } = PRIORITY_CONFIG[priority];
  return (
    <Badge variant="outline" className={className}>
      <Icon className="size-3" />
      <span>{priority}</span>
    </Badge>
  );
}

export function DeletionRequestedBadge() {
  return (
    <Badge variant="destructive">
      <AlertTriangle className="size-3" />
      <span>Deletion Requested</span>
    </Badge>
  );
}

