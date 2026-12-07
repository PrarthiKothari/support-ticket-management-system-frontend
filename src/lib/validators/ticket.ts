import type { TicketPriority } from "@/types/ticket";

export interface TicketFormValues {
  title: string;
  description: string;
  priority: TicketPriority;
}

export type TicketFieldErrors = Partial<Record<keyof TicketFormValues, string>>;

const VALID_PRIORITIES: TicketPriority[] = ["Low", "Medium", "High"];

export function validateTicketForm(values: TicketFormValues): {
  isValid: boolean;
  errors: TicketFieldErrors;
} {
  const errors: TicketFieldErrors = {};
  const trimmedTitle = values.title.trim();
  const trimmedDescription = values.description.trim();

  if (!trimmedTitle) {
    errors.title = "Title is required.";
  } else if (trimmedTitle.length > 200) {
    errors.title = "Title must be at most 200 characters.";
  }

  if (!trimmedDescription) {
    errors.description = "Description is required.";
  } else if (trimmedDescription.length > 5000) {
    errors.description = "Description must be at most 5000 characters.";
  }

  if (!VALID_PRIORITIES.includes(values.priority)) {
    errors.priority = "Please select a valid priority.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateDeleteRequestReason(reason: string): string | undefined {
  if (reason.trim().length > 500) {
    return "Reason must be at most 500 characters.";
  }
  return undefined;
}

