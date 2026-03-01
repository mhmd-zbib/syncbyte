import type { Metadata } from "next";
import { LoginForm } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your SyncByte account.",
};

export default function LoginPage() {
  return <LoginForm />;
}
