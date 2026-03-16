"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  UserCircle2,
  BookOpen,
  Trophy,
  Calendar,
  ShieldCheck,
  Star,
  Edit2,
  Globe,
  Twitter,
  Linkedin,
  GraduationCap,
  BadgeCheck,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/auth.store";
import { useAuthState } from "@/hooks/use-auth-state";

function getInitials(id: string | null) {
  if (!id) return "U";
  return id.slice(0, 2).toUpperCase();
}

const ACTIVITY_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ProfilePage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { userId } = useAuthState();

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />
      <div className="mx-auto max-w-5xl px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
          {/* Left sidebar */}
          <div className="space-y-5">
            {/* Profile card */}
            <Card className="rounded-2xl">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="relative">
                  <Avatar className="h-24 w-24">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-600 text-white font-bold text-3xl">
                      {getInitials(userId)}
                    </AvatarFallback>
                  </Avatar>
                  <Button
                    size="icon"
                    variant="outline"
                    className="absolute bottom-0 right-0 h-7 w-7 rounded-full border-2 border-background bg-background shadow-md"
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-1.5">
                    <h2 className="text-base font-bold">SyncByte User</h2>
                    <BadgeCheck className="h-4 w-4 text-blue-500" />
                  </div>
                  <p className="text-xs text-muted-foreground">Learner & Developer</p>
                </div>

                <div className="flex gap-2">
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </Badge>
                  <Badge variant="outline" className="gap-1 text-xs">
                    <GraduationCap className="h-3 w-3" />
                    Student
                  </Badge>
                </div>

                <Button size="sm" variant="outline" className="w-full gap-2">
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit profile
                </Button>
              </CardContent>
            </Card>

            {/* Links */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {[
                  { icon: Globe, label: "Website", value: "Not set" },
                  { icon: Twitter, label: "Twitter", value: "Not set" },
                  { icon: Linkedin, label: "LinkedIn", value: "Not set" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-2.5 text-sm">
                    <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-[11px] text-muted-foreground">{label}</p>
                      <p className="text-xs text-muted-foreground italic">{value}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right main content */}
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <UserCircle2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">My Profile</h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Member since {ACTIVITY_MONTHS[currentMonth]} {currentYear}
                </p>
              </div>
            </div>

            {/* Learning stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: BookOpen, value: "0", label: "Enrolled", color: "text-blue-500" },
                { icon: Trophy, value: "0", label: "Completed", color: "text-amber-500" },
                { icon: Star, value: "0", label: "Reviews left", color: "text-violet-500" },
                { icon: Calendar, value: "0", label: "Day streak", color: "text-emerald-500" },
              ].map(({ icon: Icon, value, label, color }) => (
                <Card key={label} className="rounded-xl">
                  <CardContent className="p-4 flex flex-col items-center text-center gap-1.5">
                    <Icon className={`h-5 w-5 ${color}`} />
                    <p className="text-xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* About */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">About</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <p className="text-sm text-muted-foreground italic">
                  No bio added yet. Tell the community about yourself, your background, and what you&apos;re learning.
                </p>
                <Button size="sm" variant="outline" className="gap-2">
                  <Edit2 className="h-3.5 w-3.5" />
                  Add bio
                </Button>
              </CardContent>
            </Card>

            {/* Activity heatmap placeholder */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  Learning Activity
                  <Badge variant="secondary" className="text-[10px]">Coming soon</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-12 gap-1">
                  {ACTIVITY_MONTHS.map((month, i) => (
                    <div key={month} className="space-y-1">
                      <p className="text-[10px] text-muted-foreground text-center">{month.slice(0, 1)}</p>
                      {[0, 1, 2, 3].map((week) => (
                        <div
                          key={week}
                          className={`h-3 w-full rounded-sm ${
                            i < currentMonth
                              ? "bg-muted"
                              : "bg-muted/30"
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Activity tracking will show your daily learning streaks
                </p>
              </CardContent>
            </Card>

            {/* Certificates placeholder */}
            <Card className="rounded-2xl">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Certificates</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="border border-dashed border-border rounded-xl py-10 text-center space-y-3">
                  <Trophy className="h-8 w-8 text-muted-foreground/40 mx-auto" />
                  <p className="text-sm text-muted-foreground">
                    Complete a course to earn your first certificate
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
