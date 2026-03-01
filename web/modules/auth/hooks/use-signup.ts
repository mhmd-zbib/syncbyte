import { useMutation } from "@tanstack/react-query";
import { authApi } from "../apis/auth.api";
import { useAuthStore } from "@/store/auth.store";
import type { SignupRequest } from "../types";

export function useSignup() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (data: SignupRequest) => authApi.signup(data),
    onSuccess: (response) => setAuth(response),
  });
}
