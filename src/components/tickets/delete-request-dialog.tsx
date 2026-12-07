"use client";

import * as React from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { validateDeleteRequestReason } from "@/lib/validators/ticket";
import type { Ticket } from "@/types/ticket";

interface DeleteRequestDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (ticket: Ticket, reason?: string) => Promise<void>;
}

function DeleteRequestForm({
  ticket,
  onCancel,
  onConfirm,
}: {
  ticket: Ticket;
  onCancel: () => void;
  onConfirm: (ticket: Ticket, reason?: string) => Promise<void>;
}) {
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const reasonError = validateDeleteRequestReason(reason);
    if (reasonError) {
      setError(reasonError);
      toast.error("Validation error", { description: reasonError });
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm(ticket, reason.trim() || undefined);
      onCancel();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="delete-reason">Reason (optional)</Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {reason.length}/500
          </span>
        </div>
        <Textarea
          id="delete-reason"
          placeholder="Duplicate ticket created by mistake..."
          maxLength={500}
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (error) setError(undefined);
          }}
          aria-invalid={Boolean(error)}
          disabled={isSubmitting}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="destructive" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              Sending request...
            </>
          ) : (
            <>
              <Trash2 />
              Send deletion request
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function DeleteRequestDialog({
  ticket,
  open,
  onOpenChange,
  onConfirm,
}: DeleteRequestDialogProps) {
  if (!ticket) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Request Ticket Deletion</DialogTitle>
          <DialogDescription>
            Send a deletion request to an administrator for{" "}
            <span className="font-medium text-foreground">
              &ldquo;{ticket.title}&rdquo;
            </span>
            .
          </DialogDescription>
        </DialogHeader>

        {open && (
          <DeleteRequestForm
            key={ticket.id}
            ticket={ticket}
            onCancel={() => onOpenChange(false)}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
