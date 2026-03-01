import type {Metadata} from "next";
import Link from "next/link";
import {ArrowRight, RefreshCw, Shield, Zap} from "lucide-react";
import {LandingFooter} from "@/components/layout/landing-footer";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {Separator} from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "SyncByte — Keep everything in sync",
  description:
    "SyncByte keeps your team, data, and services in perfect alignment with real-time sync, instant collaboration, and zero-config setup.",
  keywords: ["sync", "real-time", "collaboration", "data", "teams", "SyncByte"],
  openGraph: {
    title: "SyncByte — Keep everything in sync",
    description:
      "Real-time sync, instant collaboration, and airtight security for modern teams.",
    type: "website",
    url: "https://syncbyte.dev",
    siteName: "SyncByte",
  },
  twitter: {
    card: "summary_large_image",
    title: "SyncByte — Keep everything in sync",
    description:
      "Real-time sync, instant collaboration, and airtight security for modern teams.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: "https://syncbyte.dev",
  },
};

const features = [
  {
    icon: Zap,
    title: "Blazing fast",
    description:
      "Sub-100ms sync latency ensures your team always works with the freshest data — no stale state, ever.",
  },
  {
    icon: Shield,
    title: "Secure by default",
    description:
      "End-to-end encryption and role-based access control baked in on every resource from day one.",
  },
  {
    icon: RefreshCw,
    title: "Real-time sync",
    description:
      "Changes propagate instantly across every connected device and service without lifting a finger.",
  },
];

const stats = [
  { value: "< 100ms", label: "Sync latency" },
  { value: "99.99%", label: "Uptime SLA" },
  { value: "256-bit", label: "AES encryption" },
];

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SyncByte",
    url: "https://syncbyte.dev",
    description:
      "SyncByte keeps your team, data, and services in perfect alignment with real-time sync, instant collaboration, and zero-config setup.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="relative min-h-screen bg-zinc-950 text-zinc-50 overflow-hidden">
        {/* Dot grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Ambient glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-start justify-center pt-10"
        >
          <div className="h-[500px] w-[700px] rounded-full bg-blue-500/10 blur-[120px]" />
        </div>

        <main className="relative mx-auto max-w-5xl px-6 pt-24 pb-24">
          {/* ── Hero ─────────────────────────────────────────── */}
          <section
            aria-labelledby="hero-heading"
            className="flex flex-col items-center text-center pt-32 pb-24 gap-6"
          >
            <Badge
              variant="outline"
              className="border-zinc-700 text-zinc-400 bg-zinc-900/60 backdrop-blur-sm px-4 py-1 text-xs tracking-widest rounded-full uppercase"
            >
              Now in early access
            </Badge>

            <h1
              id="hero-heading"
              className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.1] max-w-3xl"
            >
              Keep everything{" "}
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-violet-400 bg-clip-text text-transparent">
                in sync
              </span>
            </h1>

            <p className="max-w-xl text-lg text-zinc-400 leading-relaxed">
              SyncByte brings your team, data, and services into perfect
              alignment — real-time sync, instant collaboration, and zero
              configuration.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
              <Button
                asChild
                size="lg"
                className="rounded-full px-8 bg-white text-zinc-950 hover:bg-zinc-200 font-semibold shadow-lg shadow-white/10 transition-all"
              >
                <Link href="/login">
                  Get Started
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
          </section>

          {/* ── Stats bar ────────────────────────────────────── */}
          <Card
            aria-label="Key metrics"
            className="flex flex-col sm:flex-row bg-zinc-900/50 border-zinc-800 rounded-2xl backdrop-blur-sm py-0 gap-0 mb-24 overflow-hidden"
          >
            {stats.map((stat, i) => (
              <div key={stat.label} className="flex flex-1 items-stretch">
                {i > 0 && (
                  <Separator
                    orientation="vertical"
                    className="hidden sm:block bg-zinc-800 self-stretch h-auto w-px"
                  />
                )}
                {i > 0 && (
                  <Separator
                    orientation="horizontal"
                    className="sm:hidden bg-zinc-800"
                  />
                )}
                <div className="flex flex-1 flex-col items-center py-6 px-8 gap-1">
                  <span className="text-2xl font-bold text-zinc-50">
                    {stat.value}
                  </span>
                  <span className="text-sm text-zinc-500">{stat.label}</span>
                </div>
              </div>
            ))}
          </Card>

          {/* ── Features ─────────────────────────────────────── */}
          <section
            id="features"
            aria-labelledby="features-heading"
            className="flex flex-col items-center text-center gap-12 mb-24"
          >
            <div className="flex flex-col gap-3">
              <h2
                id="features-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight"
              >
                Built for teams that move fast
              </h2>
              <p className="text-zinc-400 max-w-lg mx-auto">
                Everything you need to keep your stack and your people in
                perfect sync — without the overhead.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-left">
              {features.map(({ icon: Icon, title, description }) => (
                <Card
                  key={title}
                  className="group bg-zinc-900/60 border-zinc-800 rounded-2xl backdrop-blur-sm hover:border-zinc-600 transition-all duration-300 gap-4"
                >
                  <CardHeader className="px-6 pt-6 pb-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 border border-zinc-700 group-hover:border-blue-500/40 group-hover:bg-blue-500/10 transition-colors duration-300 mb-1">
                      <Icon className="h-5 w-5 text-blue-400" />
                    </div>
                    <CardTitle className="text-zinc-50">{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="px-6 pb-6">
                    <CardDescription className="text-zinc-400 leading-relaxed">
                      {description}
                    </CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* ── CTA ──────────────────────────────────────────── */}
          <Card
            aria-label="Call to action"
            className="relative bg-zinc-900/60 border-zinc-800 rounded-3xl backdrop-blur-sm overflow-hidden px-8 py-20 flex flex-col items-center text-center gap-6"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[300px] w-[300px] rounded-full bg-violet-500/10 blur-[80px]" />
            </div>

            <h2 className="relative text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50 max-w-sm">
              Ready to stay in sync?
            </h2>
            <p className="relative text-zinc-400 max-w-sm">
              Join teams already using SyncByte to ship faster and with fewer
              surprises.
            </p>
            <Button
              asChild
              size="lg"
              className="relative rounded-full px-8 bg-white text-zinc-950 hover:bg-zinc-200 font-semibold shadow-lg shadow-white/10 transition-all"
            >
              <Link href="/login">
                Get Started free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </Card>
        </main>
      </div>
      <LandingFooter/>
    </>
  );
}
