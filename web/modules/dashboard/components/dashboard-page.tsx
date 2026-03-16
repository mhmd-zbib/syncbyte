"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Compass,
  Trophy,
  Clock,
  TrendingUp,
  ArrowRight,
  GraduationCap,
  Play,
  Flame,
  Target,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth.store";

const FEATURED_PATHS = [
  {
    icon: Zap,
    title: "Full-Stack Web Developer",
    description: "React, Node.js, PostgreSQL",
    courses: 8,
    hours: 42,
    color: "from-blue-500/10 to-indigo-500/10",
    iconColor: "text-blue-500",
  },
  {
    icon: Target,
    title: "Data Science Fundamentals",
    description: "Python, Pandas, Machine Learning",
    courses: 6,
    hours: 35,
    color: "from-emerald-500/10 to-teal-500/10",
    iconColor: "text-emerald-500",
  },
  {
    icon: Flame,
    title: "DevOps & Cloud",
    description: "Docker, Kubernetes, CI/CD",
    courses: 5,
    hours: 28,
    color: "from-orange-500/10 to-amber-500/10",
    iconColor: "text-orange-500",
  },
];

const QUICK_LINKS = [
  {
    icon: Compass,
    label: "Browse courses",
    description: "Discover new topics to learn",
    href: "/courses",
  },
  {
    icon: GraduationCap,
    label: "Instructor Hub",
    description: "Create and manage your courses",
    href: "/teach",
  },
];

export function DashboardPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />

      {/* Hero welcome */}
      <div className="bg-gradient-to-r from-primary/5 via-primary/3 to-transparent border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <h1 className="text-2xl font-bold tracking-tight">My Learning</h1>
              </div>
              <p className="text-muted-foreground text-sm max-w-lg">
                Track your learning progress, continue where you left off, and discover new skills.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/courses">
                <Compass className="h-4 w-4 mr-1.5" />
                Find a course
              </Link>
            </Button>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-3 sm:grid-cols-3 gap-4 mt-8">
            {[
              { icon: BookOpen, value: "0", label: "Courses enrolled", color: "text-blue-500" },
              { icon: Trophy, value: "0", label: "Completed", color: "text-amber-500" },
              { icon: Clock, value: "0h", label: "Hours learned", color: "text-violet-500" },
            ].map(({ icon: Icon, value, label, color }) => (
              <Card key={label} className="rounded-xl border-border/60">
                <CardContent className="p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted shrink-0">
                    <Icon className={`h-5 w-5 ${color}`} />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-8 space-y-10">
        {/* My courses — empty state */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">In progress</h2>
            <Badge variant="secondary" className="text-[10px]">
              Enrollments coming soon
            </Badge>
          </div>

          <Card className="rounded-2xl border-dashed">
            <CardContent className="flex flex-col items-center text-center py-16 px-8 gap-5">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted border border-border">
                  <Play className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <div className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <TrendingUp className="h-3.5 w-3.5" />
                </div>
              </div>
              <div className="space-y-2 max-w-sm">
                <p className="font-semibold text-base">Start your learning journey</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Enroll in a course to begin tracking your progress. Your active courses,
                  completion rates, and certificates will appear here.
                </p>
              </div>
              <Button asChild className="gap-2 rounded-xl px-6">
                <Link href="/courses">
                  <Compass className="h-4 w-4" />
                  Browse courses
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>

        {/* Learning paths */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Learning paths</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Curated course bundles to take you from beginner to job-ready
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURED_PATHS.map(({ icon: Icon, title, description, courses, hours, color, iconColor }) => (
              <Link key={title} href="/courses">
                <Card className={`rounded-2xl hover:shadow-md transition-all duration-200 group cursor-pointer overflow-hidden`}>
                  <CardContent className="p-5">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${color} mb-4 border border-border group-hover:scale-105 transition-transform`}>
                      <Icon className={`h-5 w-5 ${iconColor}`} />
                    </div>
                    <h3 className="text-sm font-semibold mb-1 group-hover:text-primary transition-colors">
                      {title}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-3">{description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {courses} courses
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {hours}h
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick access */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold">Quick access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {QUICK_LINKS.map(({ icon: Icon, label, description, href }) => (
              <Link key={href} href={href}>
                <Card className="rounded-xl hover:shadow-md hover:border-primary/30 transition-all duration-200 group cursor-pointer">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted border border-border group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors shrink-0">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-xs text-muted-foreground">{description}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
