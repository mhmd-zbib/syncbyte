"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthState } from "@/hooks/use-auth-state";

function getInitials(userId: string | null): string {
  if (!userId) return "U";
  return userId.slice(0, 2).toUpperCase();
}

export function NavUserMenu() {
  const router = useRouter();
  const { isHydrated, isAuthenticated, userId, clearAuth } = useAuthState();

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  // ── Not yet hydrated — neutral skeleton, no layout shift ─────────────────
  if (!isHydrated) {
    return <Skeleton className="h-8 w-20 rounded-lg" />;
  }

  // ── Logged OUT — single "Sign in" button ──────────────────────────────────
  if (!isAuthenticated) {
    return (
      <Button
        asChild
        size="sm"
        className="h-8 px-4 text-xs font-semibold rounded-lg"
      >
        <Link href="/login">Sign in</Link>
      </Button>
    );
  }

  // ── Logged IN — avatar → dropdown ────────────────────────────────────────
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full h-8 w-8 p-0 hover:bg-transparent focus-visible:ring-2 focus-visible:ring-blue-500/60"
          aria-label="Open user menu"
        >
          <Avatar size="sm">
            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-600 text-white font-semibold text-[10px]">
              {getInitials(userId)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-52 rounded-xl p-1"
      >
        <DropdownMenuLabel className="px-2 py-1.5 text-xs text-muted-foreground font-normal truncate">
          {userId ? `${userId.slice(0, 12)}…` : "My Account"}
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild className="gap-2.5 cursor-pointer">
            <Link href="/profile">
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
              Profile
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild className="gap-2.5 cursor-pointer">
            <Link href="/courses">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              Browse Courses
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild className="gap-2.5 cursor-pointer">
            <Link href="/teach">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
              Instructor Hub
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild className="gap-2.5 cursor-pointer">
            <Link href="/dashboard">
              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
              Dashboard
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem asChild className="gap-2.5 cursor-pointer">
          <Link href="/settings">
            <Settings className="h-4 w-4 text-muted-foreground" />
            Settings
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          onClick={handleLogout}
          className="gap-2.5 cursor-pointer text-red-400 focus:text-red-300 focus:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

