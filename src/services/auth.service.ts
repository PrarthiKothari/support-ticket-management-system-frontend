import type { LoginDto, RegisterDto, User } from "@/types/auth";

const MOCK_USERS_STORAGE_KEY = "stms_mock_users";
const MOCK_SESSION_STORAGE_KEY = "stms_mock_current_user";

interface StoredMockUser extends User {
  password: string;
}

const DEFAULT_SEED_USERS: StoredMockUser[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    name: "Support User",
    email: "user@example.com",
    role: "USER",
    password: "password123",
    createdAt: "2026-01-01T09:00:00.000Z",
    updatedAt: "2026-01-01T09:00:00.000Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440099",
    name: "Admin User",
    email: "admin@example.com",
    role: "ADMIN",
    password: "admin123",
    createdAt: "2026-01-01T09:00:00.000Z",
    updatedAt: "2026-01-01T09:00:00.000Z",
  },
];

function getStoredUsers(): StoredMockUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_USERS_STORAGE_KEY);
    if (!raw) {
      saveStoredUsers(DEFAULT_SEED_USERS);
      return DEFAULT_SEED_USERS;
    }
    return JSON.parse(raw) as StoredMockUser[];
  } catch {
    return DEFAULT_SEED_USERS;
  }
}

function saveStoredUsers(users: StoredMockUser[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MOCK_USERS_STORAGE_KEY, JSON.stringify(users));
}

function toPublicUser({ password: _password, ...user }: StoredMockUser): User {
  void _password;
  return user;
}

export async function registerUser(payload: RegisterDto): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  const users = getStoredUsers();
  const normalizedEmail = payload.email.trim().toLowerCase();

  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const newUser: StoredMockUser = {
    id: crypto.randomUUID(),
    name: payload.name.trim(),
    email: normalizedEmail,
    role: "USER",
    password: payload.password,
    createdAt: now,
    updatedAt: now,
  };

  saveStoredUsers([...users, newUser]);
  return toPublicUser(newUser);
}

export async function loginUser(payload: LoginDto): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 400));

  const users = getStoredUsers();
  const normalizedEmail = payload.email.trim().toLowerCase();

  const matched = users.find(
    (user) =>
      user.email.toLowerCase() === normalizedEmail &&
      user.password === payload.password
  );

  if (!matched) {
    throw new Error("Invalid email or password.");
  }

  const publicUser = toPublicUser(matched);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      MOCK_SESSION_STORAGE_KEY,
      JSON.stringify(publicUser)
    );
    window.dispatchEvent(new Event("stms-auth-change"));
  }
  return publicUser;
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOCK_SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
    window.dispatchEvent(new Event("stms-auth-change"));
  }
}
