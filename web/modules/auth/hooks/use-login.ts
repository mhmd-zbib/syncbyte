import { useMutation } from "@tanstack/react-query";
import { authApi } from "../apis/auth.api";
import { useAuthStore } from "@/store/auth.store";
import type { LoginRequest } from "../types";

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => setAuth(response),
  });
}
