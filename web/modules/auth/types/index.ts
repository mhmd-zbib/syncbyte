import type { z } from "zod";
import type { SignupSchema, LoginSchema } from "../schemas";

export type SignupFormValues = z.infer<typeof SignupSchema>;
export type LoginFormValues = z.infer<typeof LoginSchema>;

export interface SignupRequest extends SignupFormValues {
  role: "USER";
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
  isOnboarded: boolean;
  isSubscribed: boolean;
}

// Alias kept for the login hook
export type LoginRequest = LoginFormValues;
