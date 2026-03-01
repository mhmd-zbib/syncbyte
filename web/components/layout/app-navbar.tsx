"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";

export function AppNavbar() {
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const router = useRouter();

  function handleLogout() {
    clearAuth();
    router.push("/login");
  }

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/courses"
          className="flex items-center gap-2.5 group"
        >
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 4L7 1L12 4V10L7 13L2 10V4Z"
                stroke="white"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M7 1V13M2 4L12 10M12 4L2 10"
                stroke="white"
                strokeWidth="1"
                strokeOpacity="0.5"
              />
            </svg>
          </div>
          <span className="font-semibold text-zinc-50 tracking-tight text-sm">
            SyncByte
          </span>
        </Link>

        {/* Right side */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="h-8 gap-2 text-zinc-500 hover:text-zinc-50 hover:bg-zinc-800/80 rounded-lg px-3 text-xs font-medium transition-all"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
