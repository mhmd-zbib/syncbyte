"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthState } from "@/hooks/use-auth-state";

/**
 * Smart CTA buttons for the hero section.
 * - Not hydrated yet → skeleton-width neutral placeholder (no layout shift)
 * - Logged in        → "Go to courses" primary + "Dashboard" ghost
 * - Logged out       → "Get started" primary + "See how it works" ghost
 */
export function HeroCTA() {
  const { isHydrated, isAuthenticated } = useAuthState();

  if (!isHydrated) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
        <Skeleton className="h-11 w-36 rounded-full bg-zinc-800/50" />
        <Skeleton className="h-11 w-40 rounded-full bg-zinc-800/30" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
        <Button
          asChild
          size="lg"
          className="rounded-full px-8 bg-white text-zinc-950 hover:bg-zinc-100 font-semibold shadow-lg shadow-white/10 transition-all"
        >
          <Link href="/courses">
            <BookOpen className="mr-2 h-4 w-4" />
            Go to Courses
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="lg"
          className="rounded-full px-8 text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-all"
        >
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
      <Button
        asChild
        size="lg"
        className="rounded-full px-8 bg-white text-zinc-950 hover:bg-zinc-100 font-semibold shadow-lg shadow-white/10 transition-all"
      >
        <Link href="/signup">
          Get Started free
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="lg"
        className="rounded-full px-8 text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800 transition-all"
      >
        <Link href="#features">See how it works</Link>
      </Button>
    </div>
  );
}

