"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Search,
  Code2,
  Database,
  Server,
  Smartphone,
  Shield,
  Zap,
  RefreshCw,
  BookOpen,
  Users,
  Star,
  Play,
  CheckCircle2,
  TrendingUp,
  Award,
  Globe,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { LandingFooter } from "@/components/layout/landing-footer";

const categories = [
  { icon: Code2, label: "Web Development", slug: "web-dev", courses: "120+ courses", color: "from-blue-500/10 to-indigo-500/10", iconColor: "text-blue-500" },
  { icon: Database, label: "Data Science", slug: "data-science", courses: "90+ courses", color: "from-emerald-500/10 to-teal-500/10", iconColor: "text-emerald-500" },
  { icon: Server, label: "DevOps", slug: "devops", courses: "60+ courses", color: "from-orange-500/10 to-amber-500/10", iconColor: "text-orange-500" },
  { icon: Smartphone, label: "Mobile", slug: "mobile", courses: "45+ courses", color: "from-violet-500/10 to-purple-500/10", iconColor: "text-violet-500" },
  { icon: Shield, label: "Security", slug: "security", courses: "55+ courses", color: "from-rose-500/10 to-pink-500/10", iconColor: "text-rose-500" },
];

const features = [
  {
    icon: Zap,
    title: "Learn at your pace",
    description: "Self-paced video lessons you can pause, rewind, and rewatch — no deadlines, no pressure.",
  },
  {
    icon: Star,
    title: "Expert instructors",
    description: "Every course is crafted by practitioners with real-world experience in their field.",
  },
  {
    icon: RefreshCw,
    title: "Always up to date",
    description: "Course content is regularly refreshed to reflect the latest tools, patterns, and best practices.",
  },
];

const stats = [
  { icon: BookOpen, value: "500+", label: "Courses" },
  { icon: Users, value: "50k+", label: "Students" },
  { icon: Star, value: "4.8", label: "Avg. rating" },
  { icon: Globe, value: "10+", label: "Languages" },
];

const TESTIMONIALS = [
  {
    quote: "SyncByte completely changed how I approach learning. The video quality and course structure is outstanding.",
    author: "Alex M.",
    role: "Frontend Developer",
    rating: 5,
  },
  {
    quote: "I went from zero to deploying my own Kubernetes cluster in 4 weeks. The DevOps track is phenomenal.",
    author: "Sarah K.",
    role: "DevOps Engineer",
    rating: 5,
  },
  {
    quote: "The instructors really know their stuff. Every lesson is dense with practical knowledge I could apply immediately.",
    author: "Omar T.",
    role: "Full-Stack Developer",
    rating: 5,
  },
];

const WHY_SYNCBYTE = [
  "Lifetime access to all course materials",
  "Learn at your own pace, no deadlines",
  "Certificate upon course completion",
  "Mobile & desktop compatible player",
  "Community forums and Q&A",
  "Regular content updates",
];

export function LandingPage() {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState("");

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchValue.trim();
    router.push(q ? `/courses?search=${encodeURIComponent(q)}` : "/courses");
  }

  return (
    <>
      <div className="relative bg-background overflow-hidden">
        {/* Dot grid background */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.05] dark:opacity-[0.03] text-foreground"
          style={{
            backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Top glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-start justify-center pt-0">
          <div className="h-[600px] w-[900px] rounded-full bg-blue-500/8 blur-[140px]" />
        </div>

        <main className="relative mx-auto max-w-6xl px-6">
          {/* ── Hero ──────────────────────────────────────────────── */}
          <section
            aria-labelledby="hero-heading"
            className="flex flex-col items-center text-center pt-32 pb-16 gap-8"
          >
            <Badge
              variant="outline"
              className="px-4 py-1 text-xs tracking-widest rounded-full uppercase gap-2"
            >
              <TrendingUp className="h-3 w-3 text-primary" />
              Now in early access
            </Badge>

            <h1
              id="hero-heading"
              className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.08] max-w-4xl"
            >
              Master modern tech,{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-blue-400 dark:via-blue-300 dark:to-violet-400 bg-clip-text text-transparent">
                one course at a time
              </span>
            </h1>

            <p className="max-w-2xl text-lg text-muted-foreground leading-relaxed">
              Structured, expert-led courses for developers who want to go from beginner
              to production-ready — in any stack, at any pace.
            </p>

            {/* Hero Search */}
            <form
              onSubmit={handleHeroSearch}
              className="w-full max-w-xl flex items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="What do you want to learn?"
                  className="h-12 pl-10 pr-4 text-sm rounded-xl [&::-webkit-search-cancel-button]:hidden shadow-sm"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 px-6 rounded-xl font-semibold shadow-sm">
                Search
              </Button>
            </form>

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span className="font-medium">Trending:</span>
              {["React", "Python", "Kubernetes", "Swift", "Docker"].map((tag) => (
                <Link
                  key={tag}
                  href={`/courses?search=${encodeURIComponent(tag)}`}
                  className="underline-offset-2 hover:underline hover:text-foreground transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                {["A", "B", "C", "D"].map((l) => (
                  <div
                    key={l}
                    className="h-7 w-7 rounded-full border-2 border-background bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-[10px] font-bold text-white"
                  >
                    {l}
                  </div>
                ))}
              </div>
              <span>
                Join <strong className="text-foreground">50,000+</strong> developers already learning
              </span>
            </div>
          </section>

          {/* ── Stats ─────────────────────────────────────────────── */}
          <section aria-label="Platform statistics" className="pb-20">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map(({ icon: Icon, value, label }) => (
                <Card key={label} className="rounded-2xl py-0 border-border/60 shadow-sm">
                  <div className="flex flex-col items-center py-8 gap-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <span className="text-3xl font-bold text-foreground">{value}</span>
                    <span className="text-sm text-muted-foreground">{label}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* ── Category Browse ───────────────────────────────────── */}
          <section
            id="categories"
            aria-labelledby="categories-heading"
            className="pb-24"
          >
            <div className="flex flex-col gap-3 mb-10 text-center">
              <h2
                id="categories-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight"
              >
                Browse by category
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Find courses in the domains that matter most to your career.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {categories.map(({ icon: Icon, label, slug, courses, color, iconColor }) => (
                <Link key={slug} href={`/courses?category=${slug}`}>
                  <Card className="rounded-2xl hover:shadow-md hover:border-primary/30 transition-all duration-200 cursor-pointer group overflow-hidden">
                    <CardContent className="flex flex-col items-center text-center p-6 gap-3">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${color} border border-border group-hover:scale-105 transition-transform duration-200`}>
                        <Icon className={`h-6 w-6 ${iconColor}`} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold leading-tight group-hover:text-primary transition-colors">{label}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{courses}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* ── Features ──────────────────────────────────────────── */}
          <section
            id="features"
            aria-labelledby="features-heading"
            className="pb-24"
          >
            <div className="flex flex-col gap-3 mb-10 text-center">
              <h2
                id="features-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight"
              >
                Built for how developers actually learn
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Structured paths, expert content, and a platform designed to keep
                you in flow — not in frustration.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {features.map(({ icon: Icon, title, description }) => (
                <Card
                  key={title}
                  className="group rounded-2xl hover:shadow-md transition-all duration-300"
                >
                  <CardHeader className="px-6 pt-6 pb-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 group-hover:bg-primary/15 transition-colors duration-300 mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base">{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-6">
                    <CardDescription className="leading-relaxed">{description}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* ── Why SyncByte ──────────────────────────────────────── */}
          <section className="pb-24">
            <Card className="rounded-3xl overflow-hidden border-border/60">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                  <div className="flex flex-col justify-center p-10 gap-6">
                    <div>
                      <Badge variant="secondary" className="mb-4">Why SyncByte</Badge>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug mb-3">
                        Everything you need to level up
                      </h2>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        We&apos;ve built a platform that gets out of your way and lets you focus on what matters — learning.
                      </p>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {WHY_SYNCBYTE.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div>
                      <Button asChild className="rounded-xl px-6 font-semibold">
                        <Link href="/courses">
                          Start learning today
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                  {/* Decorative panel */}
                  <div className="relative hidden md:flex items-center justify-center bg-gradient-to-br from-blue-500/8 via-indigo-500/5 to-violet-500/8 min-h-[280px] border-l border-border">
                    <div aria-hidden className="absolute inset-0">
                      <div className="absolute top-8 right-8 h-32 w-32 rounded-full bg-blue-500/10 blur-3xl" />
                      <div className="absolute bottom-8 left-8 h-24 w-24 rounded-full bg-violet-500/10 blur-3xl" />
                    </div>
                    <div className="relative grid grid-cols-2 gap-3 p-10">
                      {[
                        { icon: BookOpen, label: "500+ Courses", sub: "All topics" },
                        { icon: Users, label: "50k+ Students", sub: "Active learners" },
                        { icon: Award, label: "Certificates", sub: "Shareable" },
                        { icon: Star, label: "4.8/5 Rating", sub: "Avg. score" },
                      ].map(({ icon: Icon, label, sub }) => (
                        <div
                          key={label}
                          className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-background/60 backdrop-blur-sm border border-border/60 text-center shadow-sm"
                        >
                          <Icon className="h-5 w-5 text-primary" />
                          <span className="text-xs font-semibold">{label}</span>
                          <span className="text-[10px] text-muted-foreground">{sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* ── Instructor CTA ────────────────────────────────────── */}
          <section className="pb-24">
            <Card className="rounded-3xl overflow-hidden">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                  <div className="flex flex-col justify-center p-10 gap-4">
                    <Badge variant="secondary" className="w-fit">
                      For instructors
                    </Badge>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
                      Share your expertise with thousands of learners
                    </h2>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Create structured video courses, manage your curriculum, and build a following
                      of developers who trust your teaching.
                    </p>
                    <div className="flex gap-3 mt-2">
                      <Button asChild size="lg" className="rounded-xl px-6 font-semibold">
                        <Link href="/teach">
                          <Play className="h-4 w-4 mr-2" />
                          Start teaching
                        </Link>
                      </Button>
                      <Button asChild size="lg" variant="outline" className="rounded-xl px-6">
                        <Link href="/courses">Browse courses</Link>
                      </Button>
                    </div>
                  </div>
                  <div className="relative hidden md:flex items-center justify-center bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-violet-500/10 min-h-[240px]">
                    <div aria-hidden className="absolute inset-0">
                      <div className="absolute top-8 right-8 h-32 w-32 rounded-full bg-blue-500/15 blur-3xl" />
                      <div className="absolute bottom-8 left-8 h-24 w-24 rounded-full bg-violet-500/15 blur-3xl" />
                    </div>
                    <div className="relative grid grid-cols-2 gap-3 p-8">
                      {[
                        { icon: BookOpen, label: "Create courses" },
                        { icon: Users, label: "Reach students" },
                        { icon: Star, label: "Get rated" },
                        { icon: Zap, label: "Earn impact" },
                      ].map(({ icon: Icon, label }) => (
                        <div
                          key={label}
                          className="flex flex-col items-center gap-2 p-3 rounded-xl bg-background/60 backdrop-blur-sm border border-border/60 text-center"
                        >
                          <Icon className="h-5 w-5 text-primary" />
                          <span className="text-xs font-medium">{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* ── Testimonials ──────────────────────────────────────── */}
          <section className="pb-24">
            <div className="flex flex-col gap-3 mb-10 text-center">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Loved by developers worldwide
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Join tens of thousands who have already transformed their careers on SyncByte.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {TESTIMONIALS.map(({ quote, author, role, rating }) => (
                <Card key={author} className="rounded-2xl">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex gap-0.5">
                      {Array.from({ length: rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed italic">
                      &ldquo;{quote}&rdquo;
                    </p>
                    <Separator />
                    <div>
                      <p className="text-sm font-semibold">{author}</p>
                      <p className="text-xs text-muted-foreground">{role}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* ── Bottom CTA ────────────────────────────────────────── */}
          <section className="pb-24">
            <Card className="relative rounded-3xl overflow-hidden px-8 py-20 flex flex-col items-center text-center gap-6 bg-gradient-to-br from-primary/5 via-primary/3 to-transparent">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <div className="h-[300px] w-[300px] rounded-full bg-violet-500/10 blur-[80px]" />
              </div>
              <Badge variant="outline" className="relative px-4 py-1 text-xs tracking-widest rounded-full uppercase">
                Free to get started
              </Badge>
              <h2 className="relative text-3xl sm:text-4xl font-bold tracking-tight max-w-sm">
                Ready to level up?
              </h2>
              <p className="relative text-muted-foreground max-w-sm">
                Join thousands of developers already building real skills on SyncByte.
              </p>
              <div className="relative flex gap-3">
                <Button asChild size="lg" className="rounded-full px-8 font-semibold">
                  <Link href="/signup">
                    Get started free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                  <Link href="/courses">Browse courses</Link>
                </Button>
              </div>
            </Card>
          </section>
        </main>
      </div>
      <LandingFooter />
    </>
  );
}
