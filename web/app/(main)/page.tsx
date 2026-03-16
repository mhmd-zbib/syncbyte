import type { Metadata } from "next";
import { LandingPage } from "@/modules/landing";

export const metadata: Metadata = {
  title: "SyncByte — Master modern tech, one course at a time",
  description:
    "Structured, expert-led courses for developers who want to go from beginner to production-ready — in any stack, at any pace.",
  keywords: ["courses", "learn", "development", "programming", "SyncByte"],
  openGraph: {
    title: "SyncByte — Master modern tech, one course at a time",
    description: "Expert-led developer courses. Learn React, Python, DevOps, and more.",
    type: "website",
    url: "https://syncbyte.dev",
    siteName: "SyncByte",
  },
  twitter: {
    card: "summary_large_image",
    title: "SyncByte — Master modern tech, one course at a time",
    description: "Expert-led developer courses. Learn React, Python, DevOps, and more.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "https://syncbyte.dev" },
};

export default function HomePage() {
  return <LandingPage />;
}
