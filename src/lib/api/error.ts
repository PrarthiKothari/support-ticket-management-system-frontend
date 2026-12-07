import { clearSessionUser } from "@/lib/auth-session";

interface BackendErrorPayload {
  message?: string | string[];
  error?: string;
  statusCode?: number;
  errorCode?: string;
}

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  details: string[];

  constructor(
    message: string,
    status: number,
    options?: { errorCode?: string; details?: string[] }
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorCode = options?.errorCode;
    this.details = options?.details ?? [];
  }
}

export function parseApiError(
  error: unknown,
  response?: Response,
  fallback = "Request failed. Please try again."
): ApiError {
  const status = response?.status ?? 0;

  if (status === 401) {
    clearSessionUser();
  }

  if (error && typeof error === "object") {
    const payload = error as BackendErrorPayload;
    const rawMessage = payload.message;

    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
      const details = rawMessage.map((item) => String(item));
      return new ApiError(details[0], status, {
        errorCode: payload.errorCode,
        details,
      });
    }

    if (typeof rawMessage === "string" && rawMessage.trim().length > 0) {
      const friendlyMessage =
        status === 401 && rawMessage === "Unauthorized"
          ? "Your session has expired or you are not signed in."
          : rawMessage;

      return new ApiError(friendlyMessage, status, {
        errorCode: payload.errorCode,
        details: [friendlyMessage],
      });
    }

    if (typeof payload.error === "string" && payload.error.trim().length > 0) {
      return new ApiError(payload.error, status, {
        errorCode: payload.errorCode,
        details: [payload.error],
      });
    }
  }

  if (error instanceof Error) {
    const isNetworkError =
      error.name === "TypeError" ||
      error.message.toLowerCase().includes("fetch");
    return new ApiError(
      isNetworkError
        ? "Unable to reach the server. Please check that the backend is running."
        : error.message,
      status
    );
  }

  return new ApiError(fallback, status);
}

export async function executeApiRequest<
  T extends { data?: unknown; error?: unknown; response: Response },
>(request: () => Promise<T>, fallback: string): Promise<T> {
  let result: T;
  try {
    result = await request();
  } catch (networkError) {
    throw parseApiError(networkError, undefined, fallback);
  }

  if (result.error || !result.response.ok) {
    throw parseApiError(result.error, result.response, fallback);
  }

  return result;
}
