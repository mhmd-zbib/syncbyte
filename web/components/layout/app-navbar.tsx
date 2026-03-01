"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NavUserMenu } from "./nav-user-menu";
import { useNavSearch } from "@/hooks/use-nav-search";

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
      <span className="font-semibold text-zinc-50 tracking-tight text-sm select-none">
        SyncByte
      </span>
    </Link>
  );
}

// ── Search — live, URL-synced via useNavSearch ────────────────────────────────
function NavSearch() {
  const { value, onChange, onSubmit, onClear, onKeyDown } = useNavSearch();

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className="relative w-full max-w-xs hidden sm:flex items-center"
    >
      {/* Submit acts as the search icon */}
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
        placeholder="Search courses…"
        aria-label="Search courses"
        autoComplete="off"
        className="h-8 pl-8 pr-7 text-xs bg-zinc-900 border-zinc-800 text-zinc-200 placeholder:text-zinc-600 focus-visible:ring-0 focus-visible:border-zinc-600 [&::-webkit-search-cancel-button]:hidden"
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
    </form>
  );
}

// ── Root ─────────────────────────────────────────────────────────────────────
export function AppNavbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-md supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-14 flex items-center gap-4">
        {/* Left — logo always routes to / */}
        <NavLogo />

        {/* Center — live search, synced with /courses URL */}
        <div className="flex-1 flex justify-center">
          <NavSearch />
        </div>

        {/* Right — smart auth (skeleton → sign in btn → avatar dropdown) */}
        <NavUserMenu />
      </div>
    </header>
  );
}
