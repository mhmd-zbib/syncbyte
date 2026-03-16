import { create } from "zustand";
import { persist } from "zustand/middleware";
import { tokenStorage } from "@/lib/token";
import type { AuthResponse } from "@/modules/auth/types";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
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
      accessToken: null,
      refreshToken: null,
      userId: null,
      isOnboarded: false,
      isSubscribed: false,
      isAuthenticated: false,

      setAuth: (response) => {
        tokenStorage.setTokens(response.accessToken, response.refreshToken);
        set({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          userId: response.userId,
          isOnboarded: response.isOnboarded,
          isSubscribed: response.isSubscribed,
          isAuthenticated: true,
        });
      },

      clearAuth: () => {
        tokenStorage.clearTokens();
        set({
          accessToken: null,
          refreshToken: null,
          userId: null,
          isOnboarded: false,
          isSubscribed: false,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "sb_auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        userId: state.userId,
        isOnboarded: state.isOnboarded,
        isSubscribed: state.isSubscribed,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.accessToken && state?.refreshToken) {
          tokenStorage.setTokens(state.accessToken, state.refreshToken);
        }
      },
    }
  )
);
