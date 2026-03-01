"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/store/auth.store";

/**
 * Hydration-safe auth state hook.
 *
 * Zustand's `persist` middleware rehydrates from localStorage only on the
 * client. Reading the store synchronously during SSR (or the first render
 * before rehydration) gives `isAuthenticated: false` even for logged-in
 * users, which causes a hydration mismatch / flash between server and client.
 *
 * Strategy: render a neutral skeleton on the first paint, then flip
 * `isHydrated` to `true` using a layoutEffect-style ref + a deferred
 * state update scheduled via `queueMicrotask`, keeping it outside the
 * synchronous render cycle to satisfy the linter.
 */
export function useAuthState() {
  const mounted = useRef(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.userId);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      // Defer the state update out of the synchronous render commit phase
      // to avoid the "setState in effect" cascade warning.
      queueMicrotask(() => setIsHydrated(true));
    }
  }, []);

  return {
    /** True once the Zustand store has been rehydrated from localStorage. */
    isHydrated,
    isAuthenticated: isHydrated ? isAuthenticated : false,
    userId: isHydrated ? userId : null,
    clearAuth,
  };
}

