"use client";

import type { ReactNode } from "react";
import { Calendar, Clock, Hash, Pencil, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { DeletionRequestedBadge, TicketPriorityBadge, TicketStatusBadge } from "@/components/tickets/ticket-badges";
import { formatDateTime } from "@/lib/format";
import type { Ticket } from "@/types/ticket";

interface TicketDetailDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (ticket: Ticket) => void;
  onRequestDelete?: (ticket: Ticket) => void;
  extraFooter?: ReactNode;
}

export function TicketDetailDialog({
  ticket,
  open,
  onOpenChange,
  onEdit,
  onRequestDelete,
  extraFooter,
}: TicketDetailDialogProps) {
  if (!ticket) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-8">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <TicketStatusBadge status={ticket.status} />
            <TicketPriorityBadge priority={ticket.priority} />
            {ticket.deleteRequested && <DeletionRequestedBadge />}
          </div>
          <DialogTitle className="text-lg leading-snug">
            {ticket.title}
          </DialogTitle>
          <DialogDescription>
            Submitted on {formatDateTime(ticket.createdAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Description
            </h4>
            <div className="rounded-2xl border bg-muted/40 p-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
              {ticket.description}
            </div>
          </div>

          {ticket.deleteRequested && (
            <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-3.5 text-sm">
              <p className="font-medium text-destructive">
                Deletion request pending admin review
              </p>
              {ticket.deleteRequestedAt && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Requested on {formatDateTime(ticket.deleteRequestedAt)}
                </p>
              )}
              <p className="mt-2 text-xs text-foreground">
                <span className="font-medium">Reason: </span>
                {ticket.deleteReason || "No reason provided."}
              </p>
            </div>
          )}

          <Separator />

          <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <Hash className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-muted-foreground">Ticket ID</dt>
                <dd className="truncate font-mono text-foreground">
                  {ticket.id}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <User className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div className="min-w-0">
                <dt className="text-muted-foreground">Created By (User ID)</dt>
                <dd className="truncate font-mono text-foreground">
                  {ticket.userId}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-muted-foreground">Created At</dt>
                <dd className="text-foreground">
                  {formatDateTime(ticket.createdAt)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <div>
                <dt className="text-muted-foreground">Last Updated</dt>
                <dd className="text-foreground">
                  {formatDateTime(ticket.updatedAt)}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {(onEdit || onRequestDelete || extraFooter) && (
          <DialogFooter className="pt-2">
            {extraFooter}
            {onRequestDelete && !ticket.deleteRequested && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onOpenChange(false);
                  onRequestDelete(ticket);
                }}
              >
                <Trash2 />
                Request Deletion
              </Button>
            )}
            {onEdit && (
              <Button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(ticket);
                }}
              >
                <Pencil />
                Edit Ticket
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

