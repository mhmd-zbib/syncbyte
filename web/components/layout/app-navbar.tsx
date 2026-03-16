"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Search, X, GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NavUserMenu } from "./nav-user-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { CourseSearchSuggestions } from "@/modules/courses/components/course-search-suggestions";
import { useNavSearch } from "@/hooks/use-nav-search";
import { useAuthState } from "@/hooks/use-auth-state";

// ── Logo ─────────────────────────────────────────────────────────────────────
function NavLogo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 group shrink-0"
      aria-label="SyncByte home"
    >
      <Image
        src="/logo.png"
        alt="SyncByte"
        width={28}
        height={28}
        className="rounded"
        priority
      />
      <span className="font-semibold text-foreground tracking-tight text-sm select-none hidden sm:inline">
        SyncByte
      </span>
    </Link>
  );
}

// ── Nav links ─────────────────────────────────────────────────────────────────
function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="hidden md:flex items-center gap-1">
      <Link
        href="/courses"
        className={cn(
          "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
          pathname.startsWith("/courses")
            ? "text-foreground bg-muted"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
        )}
      >
        Courses
      </Link>
    </nav>
  );
}

// ── Search — live, URL-synced via useNavSearch ────────────────────────────────
function NavSearch() {
  const {
    value,
    onChange,
    onSubmit,
    onClear,
    onKeyDown,
    suggestionsOpen,
    closeSuggestions,
    openSuggestions,
  } = useNavSearch();

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="relative w-full max-w-sm hidden sm:flex items-center"
    >
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label="Search courses"
        className="absolute left-0 h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
      >
        <Search className="h-3.5 w-3.5" />
      </Button>

      <Input
        type="search"
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onFocus={openSuggestions}
        placeholder="Search courses…"
        aria-label="Search courses"
        autoComplete="off"
        className="h-8 pl-8 pr-7 text-xs [&::-webkit-search-cancel-button]:hidden"
      />

      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-0 h-8 w-7 text-muted-foreground hover:text-foreground hover:bg-transparent"
        >
          <X className="h-3 w-3" />
        </Button>
      )}

      {suggestionsOpen && (
        <CourseSearchSuggestions query={value} onClose={closeSuggestions} />
      )}
    </form>
  );
}

// ── Teach button (auth-gated) ────────────────────────────────────────────────
function TeachButton() {
  const { isHydrated, isAuthenticated } = useAuthState();
  if (!isHydrated || !isAuthenticated) return null;
  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className="h-8 px-3 text-xs gap-1.5 hidden sm:flex"
    >
      <Link href="/teach">
        <GraduationCap className="h-3.5 w-3.5" />
        Teach
      </Link>
    </Button>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────
export function AppNavbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-border bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-14 flex items-center gap-3">
        {/* Left */}
        <NavLogo />
        <NavLinks />

        {/* Center */}
        <div className="flex-1 flex justify-center">
          <Suspense fallback={<div className="w-full max-w-sm h-8" />}>
            <NavSearch />
          </Suspense>
        </div>

        {/* Right */}
        <TeachButton />
        <ThemeToggle />
        <NavUserMenu />
      </div>
    </header>
  );
}
