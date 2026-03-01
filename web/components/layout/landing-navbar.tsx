"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuItem,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Courses", href: "/courses" },
  { label: "About", href: "/about" },
];

export function LandingNavbar() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-5xl px-6 py-4">
        <nav
          aria-label="Main navigation"
          className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/70 backdrop-blur-md px-5 py-3 shadow-lg shadow-black/20"
        >
          {/* Logo */}
          <Link
            href="/"
            className="font-bold text-lg tracking-tight text-zinc-50 hover:text-white transition-colors"
          >
            SyncByte
          </Link>

          {/* Desktop — NavigationMenu */}
          <NavigationMenu viewport={false} className="hidden sm:flex">
            <NavigationMenuList>
              {navLinks.map(({ label, href }) => (
                <NavigationMenuItem key={href}>
                  <NavigationMenuLink
                    asChild
                    active={pathname === href}
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent text-zinc-400",
                      "hover:bg-zinc-800/60 hover:text-zinc-50",
                      "focus:bg-zinc-800/60 focus:text-zinc-50",
                      "data-[active]:bg-zinc-800 data-[active]:text-zinc-50"
                    )}
                  >
                    <Link href={href}>{label}</Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Desktop CTA */}
          <div className="hidden sm:block">
            <Button
              asChild
              size="sm"
              className="rounded-full px-5 bg-white text-zinc-950 hover:bg-zinc-200 font-semibold transition-all"
            >
              <Link href="/login">Get Started</Link>
            </Button>
          </div>

          {/* Mobile — Sheet */}
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-zinc-950 border-zinc-800 w-64"
            >
              <SheetHeader>
                <SheetTitle className="text-left text-zinc-50 font-bold tracking-tight">
                  SyncByte
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 mt-6">
                {navLinks.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      "px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      pathname === href
                        ? "bg-zinc-800 text-zinc-50"
                        : "text-zinc-400 hover:text-zinc-50 hover:bg-zinc-800/60"
                    )}
                  >
                    {label}
                  </Link>
                ))}
                <div className="mt-4 pt-4 border-t border-zinc-800">
                  <Button
                    asChild
                    className="w-full rounded-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold"
                  >
                    <Link href="/login">Get Started</Link>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}
