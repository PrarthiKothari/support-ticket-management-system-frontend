import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { SortOrder } from "@/types/ticket";

export function SortIndicator({ active, order } : {
  active: boolean;
  order: SortOrder;
}) {
  if (!active) return <ArrowUpDown className="size-3.5 text-muted-foreground" />;
  return order === "asc" ? (
    <ArrowUp className="size-3.5 text-primary" />
  ) : (
    <ArrowDown className="size-3.5 text-primary" />
  );
}

