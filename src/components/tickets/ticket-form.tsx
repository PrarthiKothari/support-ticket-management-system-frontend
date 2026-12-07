"use client";

import * as React from "react";
import { Loader2, Save, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  validateTicketForm,
  type TicketFieldErrors,
  type TicketFormValues,
} from "@/lib/validators/ticket";
import type { Ticket, TicketPriority } from "@/types/ticket";

interface TicketFormProps {
  initialTicket?: Ticket | null;
  onSubmit: (values: TicketFormValues) => Promise<void>;
  onCancel?: () => void;
}

export function TicketForm({
  initialTicket,
  onSubmit,
  onCancel,
}: TicketFormProps) {
  const isEditing = Boolean(initialTicket);
  const [values, setValues] = React.useState<TicketFormValues>({
    title: initialTicket?.title ?? "",
    description: initialTicket?.description ?? "",
    priority: initialTicket?.priority ?? "Medium",
  });
  const [errors, setErrors] = React.useState<TicketFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function handleChange<K extends keyof TicketFormValues>(
    field: K,
    value: TicketFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateTicketForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      const firstError = Object.values(validation.errors).find(Boolean);
      toast.error("Validation error", {
        description: firstError ?? "Please check the ticket form fields.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="ticket-title">Title</Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {values.title.length}/200
          </span>
        </div>
        <Input
          id="ticket-title"
          name="title"
          placeholder="Cannot connect to office VPN"
          maxLength={200}
          value={values.title}
          onChange={(e) => handleChange("title", e.target.value)}
          aria-invalid={Boolean(errors.title)}
          disabled={isSubmitting}
        />
        {errors.title && (
          <p className="text-xs text-destructive">{errors.title}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="ticket-description">Description</Label>
          <span className="text-xs text-muted-foreground tabular-nums">
            {values.description.length}/5000
          </span>
        </div>
        <Textarea
          id="ticket-description"
          name="description"
          placeholder="Provide a detailed description of the issue..."
          maxLength={5000}
          rows={4}
          className="min-h-28"
          value={values.description}
          onChange={(e) => handleChange("description", e.target.value)}
          aria-invalid={Boolean(errors.description)}
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="text-xs text-destructive">{errors.description}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="ticket-priority">Priority</Label>
        <Select
          value={values.priority}
          onValueChange={(value) =>
            handleChange("priority", value as TicketPriority)
          }
          disabled={isSubmitting}
        >
          <SelectTrigger
            id="ticket-priority"
            className="w-full"
            aria-invalid={Boolean(errors.priority)}
          >
            <SelectValue placeholder="Select priority" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="Low">Low</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="High">High</SelectItem>
          </SelectContent>
        </Select>
        {errors.priority && (
          <p className="text-xs text-destructive">{errors.priority}</p>
        )}
      </div>

      {!isEditing && (
        <p className="text-xs text-muted-foreground">
          New tickets are created with status{" "}
          <span className="font-medium text-foreground">Open</span> and linked
          to your account.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              {isEditing ? "Saving changes..." : "Creating ticket..."}
            </>
          ) : isEditing ? (
            <>
              <Save />
              Save changes
            </>
          ) : (
            <>
              <Send />
              Submit ticket
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
