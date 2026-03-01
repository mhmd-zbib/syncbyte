import { create } from "zustand";
import { persist } from "zustand/middleware";
import { tokenStorage } from "@/lib/token";
import type { AuthResponse } from "@/modules/auth/types";

interface AuthState {
  userId: string | null;
  isOnboarded: boolean;
  isSubscribed: boolean;
  isAuthenticated: boolean;
  setAuth: (response: AuthResponse) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      userId: null,
      isOnboarded: false,
      isSubscribed: false,
      isAuthenticated: false,

      setAuth: (response) => {
        tokenStorage.setTokens(response.accessToken, response.refreshToken);
        set({
          userId: response.userId,
          isOnboarded: response.isOnboarded,
          isSubscribed: response.isSubscribed,
          isAuthenticated: true,
        });
      },

      clearAuth: () => {
        tokenStorage.clearTokens();
        set({
          userId: null,
          isOnboarded: false,
          isSubscribed: false,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "sb_auth",
      // Tokens live in tokenStorage — only persist user meta here
      partialize: (state) => ({
        userId: state.userId,
        isOnboarded: state.isOnboarded,
        isSubscribed: state.isSubscribed,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
