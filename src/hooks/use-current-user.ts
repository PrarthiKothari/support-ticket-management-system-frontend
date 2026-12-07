"use client";

import * as React from "react";
import { AUTH_CHANGE_EVENT, getSessionUser, SESSION_USER_STORAGE_KEY } from "@/lib/auth-session";
import type { User } from "@/types/auth";

let cachedRaw: string | null = null;
let cachedUser: User | null = null;

function subscribe(callback: () => void): () => void {
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): User | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_USER_STORAGE_KEY);
  if (raw === cachedRaw) {
    return cachedUser;
  }
  cachedRaw = raw;
  cachedUser = getSessionUser();
  return cachedUser;
}

function getServerSnapshot(): User | null | undefined {
  return undefined;
}

export function useCurrentUser(): User | null | undefined {
  return React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
}
