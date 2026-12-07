import api from "@/lib/api/client";
import { executeApiRequest, parseApiError } from "@/lib/api/error";
import { clearSessionUser, setSessionUser } from "@/lib/auth-session";
import type { LoginDto, RegisterDto, User } from "@/types/auth";

interface AuthApiResponse {
  message?: string;
  user?: User;
}

export async function registerUser(
  payload: RegisterDto
): Promise<{ message: string; user: User }> {
  const result = await executeApiRequest(
    () =>
      api.POST("/auth/register", {
        body: {
          name: payload.name.trim(),
          email: payload.email.trim(),
          password: payload.password,
        },
      }),
    "Unable to create account."
  );

  const body = result.data as unknown as AuthApiResponse | undefined;
  if (!body?.user) {
    throw new Error("Unexpected registration response from server.");
  }

  setSessionUser(body.user);
  return {
    message: body.message ?? "Registration successful",
    user: body.user,
  };
}

export async function loginUser(
  payload: LoginDto
): Promise<{ message: string; user: User }> {
  const result = await executeApiRequest(
    () =>
      api.POST("/auth/login", {
        body: {
          email: payload.email.trim(),
          password: payload.password,
        },
      }),
    "Invalid email or password."
  );

  const body = result.data as unknown as AuthApiResponse | undefined;
  if (!body?.user) {
    throw new Error("Unexpected login response from server.");
  }

  setSessionUser(body.user);
  return {
    message: body.message ?? "Logged in successfully",
    user: body.user,
  };
}

export async function logoutUser(): Promise<{ message: string }> {
  try {
    const result = await api.POST("/auth/logout");
    clearSessionUser();

    if (
      (result.error || !result.response.ok) &&
      result.response.status !== 401
    ) {
      throw parseApiError(
        result.error,
        result.response,
        "Unable to sign out."
      );
    }

    const body = result.data as unknown as { message?: string } | undefined;
    return { message: body?.message ?? "Logged out successfully" };
  } catch (error) {
    clearSessionUser();
    throw parseApiError(error, undefined, "Unable to sign out.");
  }
}
