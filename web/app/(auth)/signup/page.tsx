import type { Metadata } from "next";
import { SignupForm } from "@/modules/auth";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your SyncByte account and start learning today.",
};

export default function SignupPage() {
  return <SignupForm />;
}
