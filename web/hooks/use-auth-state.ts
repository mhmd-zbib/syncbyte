"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/store/auth.store";


export function useAuthState() {
  const mounted = useRef(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useAuthStore((s) => s.userId);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      queueMicrotask(() => setIsHydrated(true));
    }
  }, []);

  return {

    isHydrated,
    isAuthenticated: isHydrated ? isAuthenticated : false,
    userId: isHydrated ? userId : null,
    clearAuth,
  };
}

