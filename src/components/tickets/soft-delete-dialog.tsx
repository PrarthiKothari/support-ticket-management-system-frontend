"use client";

import * as React from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Ticket } from "@/types/ticket";

interface SoftDeleteDialogProps {
  ticket: Ticket | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (ticket: Ticket) => Promise<void>;
}

export function SoftDeleteDialog({
  ticket,
  open,
  onOpenChange,
  onConfirm,
}: SoftDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  if (!ticket) return null;

  async function handleConfirm() {
    if (!ticket) return;
    setIsDeleting(true);
    try {
      await onConfirm(ticket);
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Soft Delete Ticket</DialogTitle>
          <DialogDescription>
            Are you sure you want to soft-delete{" "}
            <span className="font-medium text-foreground">
              &ldquo;{ticket.title}&rdquo;
            </span>
            ? It will be hidden from active user and admin views.
          </DialogDescription>
        </DialogHeader>

        {ticket.deleteRequested && (
          <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-3 text-xs">
            <p className="font-medium text-destructive">
              User deletion request reason:
            </p>
            <p className="mt-1 text-foreground">
              {ticket.deleteReason || "No reason provided."}
            </p>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 />
                Confirm Soft Delete
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

