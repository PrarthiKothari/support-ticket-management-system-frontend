import { CheckCircle2, CircleDot, Clock, Ticket } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { TicketCounts } from "@/types/ticket";

interface TicketSummaryCardsProps {
  counts: TicketCounts;
}

export function TicketSummaryCards({ counts }: TicketSummaryCardsProps) {
  const items = [
    {
      label: "Total Tickets",
      value: counts.total,
      icon: Ticket,
      iconClass: "bg-primary/10 text-primary",
    },
    {
      label: "Open",
      value: counts.open,
      icon: CircleDot,
      iconClass: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
    },
    {
      label: "In Progress",
      value: counts.inProgress,
      icon: Clock,
      iconClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      label: "Resolved",
      value: counts.resolved,
      icon: CheckCircle2,
      iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, iconClass }) => (
        <Card key={label} size="sm">
          <CardContent className="flex items-center justify-between gap-3 py-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {label}
              </p>
              <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">
                {value}
              </p>
            </div>
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
            >
              <Icon className="size-4" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

