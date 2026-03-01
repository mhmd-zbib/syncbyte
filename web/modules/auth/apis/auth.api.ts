import { apiClient } from "@/lib/api-client";
import type {
  AuthResponse,
  LoginRequest,
  RefreshTokenRequest,
  SignupRequest,
} from "../types";

export const authApi = {
  signup: (body: SignupRequest) =>
    apiClient.post<AuthResponse>("/v1/auth/signup", body).then((r) => r.data),

  login: (body: LoginRequest) =>
    apiClient.post<AuthResponse>("/v1/auth/login", body).then((r) => r.data),

  refresh: (body: RefreshTokenRequest) =>
    apiClient.post<AuthResponse>("/v1/auth/refresh", body).then((r) => r.data),
};
