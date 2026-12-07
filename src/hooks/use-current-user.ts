"use client";

import * as React from "react";
import { getCurrentUser } from "@/services/auth.service";
import type { User } from "@/types/auth";

let cachedRaw: string | null = null;
let cachedUser: User | null = null;

function subscribe(callback: () => void): () => void {
  window.addEventListener("stms-auth-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("stms-auth-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): User | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("stms_mock_current_user");
  if (raw === cachedRaw) {
    return cachedUser;
  }
  cachedRaw = raw;
  cachedUser = getCurrentUser();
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

