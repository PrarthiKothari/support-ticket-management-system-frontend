"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TicketForm } from "@/components/tickets/ticket-form";
import type { TicketFormValues } from "@/lib/validators/ticket";
import type { Ticket } from "@/types/ticket";

interface TicketFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket?: Ticket | null;
  onSubmit: (values: TicketFormValues) => Promise<void>;
}

export function TicketFormDialog({
  open,
  onOpenChange,
  ticket,
  onSubmit,
}: TicketFormDialogProps) {
  const isEditing = Boolean(ticket);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Support Ticket" : "Create Support Ticket"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your ticket details and priority below."
              : "Describe your issue below so our team can help you."}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <TicketForm
            key={ticket?.id ?? "new-ticket"}
            initialTicket={ticket}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
