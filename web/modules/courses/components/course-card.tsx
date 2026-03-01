"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, Star, Users, ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Course } from "../types";

// ── Helpers ──────────────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<string, string> = {
  "web-dev": "Web Dev",
  "data-science": "Data Science",
  devops: "DevOps",
  mobile: "Mobile",
  security: "Security",
};

const LEVEL_META: Record<
  string,
  { label: string; accentClass: string; dotClass: string; textClass: string }
> = {
  BEGINNER: {
    label: "Beginner",
    accentClass: "from-emerald-500/70 to-transparent",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-500",
  },
  INTERMEDIATE: {
    label: "Intermediate",
    accentClass: "from-amber-500/70 to-transparent",
    dotClass: "bg-amber-500",
    textClass: "text-amber-500",
  },
  ADVANCED: {
    label: "Advanced",
    accentClass: "from-rose-500/70 to-transparent",
    dotClass: "bg-rose-500",
    textClass: "text-rose-500",
  },
};

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatEnrolled(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
}

// ── Component ─────────────────────────────────────────────────────────────────

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const [imgError, setImgError] = useState(false);

  const instructorName = course.instructor.name ?? "Unknown";
  const initials = instructorName.slice(0, 2).toUpperCase();
  const hasRating = (course.averageRating ?? 0) > 0;
  const levelMeta = LEVEL_META[course.level] ?? LEVEL_META.BEGINNER;
  const categoryLabel = course.category
    ? (CATEGORY_LABELS[course.category] ?? course.category)
    : null;

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl block"
    >
      <Card className="relative gap-0 rounded-2xl overflow-hidden p-0 hover:shadow-xl transition-all duration-200 h-full">
        {/* ── Level accent line ── */}
        <div
          className={cn("h-[2px] w-full bg-gradient-to-r", levelMeta.accentClass)}
        />

        {/* ── Thumbnail ── */}
        <div className="relative aspect-video bg-muted overflow-hidden shrink-0">
          {course.thumbnailUrl && !imgError ? (
            <Image
              src={course.thumbnailUrl}
              alt={course.title}
              fill
              className="object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <BookOpen className="h-9 w-9 text-muted-foreground/40" />
            </div>
          )}

          {/* Rating badge */}
          {hasRating && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-background/80 backdrop-blur-sm border border-border px-2 py-0.5">
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
              <span className="text-[11px] font-semibold tabular-nums">
                {course.averageRating!.toFixed(1)}
              </span>
              {course.ratingCount != null && course.ratingCount > 0 && (
                <span className="text-[10px] text-muted-foreground">
                  (
                  {course.ratingCount >= 1000
                    ? `${(course.ratingCount / 1000).toFixed(1)}k`
                    : course.ratingCount}
                  )
                </span>
              )}
            </div>
          )}

          {/* Category badge */}
          {categoryLabel && (
            <div className="absolute bottom-2.5 left-2.5">
              <Badge
                variant="secondary"
                className="text-[10px] rounded-full bg-background/70 backdrop-blur-sm border border-border text-muted-foreground px-2 py-0.5"
              >
                {categoryLabel}
              </Badge>
            </div>
          )}
        </div>

        {/* ── Body ── */}
        <CardContent className="flex flex-col flex-1 px-4 pt-4 pb-0 gap-3">
          {/* Level indicator */}
          <div className="flex items-center gap-1.5">
            <span className={cn("h-1.5 w-1.5 rounded-full", levelMeta.dotClass)} />
            <span
              className={cn(
                "text-[10px] font-semibold uppercase tracking-widest",
                levelMeta.textClass,
              )}
            >
              {levelMeta.label}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-foreground transition-colors">
            {course.title}
          </h3>

          {/* Description */}
          {course.description && (
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1">
              {course.description}
            </p>
          )}

          {/* Instructor */}
          <div className="flex items-center gap-2">
            <Avatar className="h-5 w-5 shrink-0">
              <AvatarImage
                src={course.instructor.avatarUrl ?? undefined}
                alt={instructorName}
              />
              <AvatarFallback className="text-[9px] font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground truncate">{instructorName}</span>
          </div>
        </CardContent>

        {/* ── Footer ── */}
        <CardFooter className="px-4 pt-3 pb-4 flex flex-col gap-3 mt-auto">
          <Separator />
          <div className="flex items-center justify-between w-full">
            {/* Meta stats */}
            <div className="flex items-center gap-3 text-muted-foreground">
              {course.lessonCount != null && (
                <span className="flex items-center gap-1 text-[11px]">
                  <BookOpen className="h-3 w-3 shrink-0" />
                  {course.lessonCount}
                </span>
              )}
              {course.durationMinutes != null && (
                <span className="flex items-center gap-1 text-[11px]">
                  <Clock className="h-3 w-3 shrink-0" />
                  {formatDuration(course.durationMinutes)}
                </span>
              )}
              <span className="flex items-center gap-1 text-[11px]">
                <Users className="h-3 w-3 shrink-0" />
                {formatEnrolled(course.enrolledCount)}
              </span>
            </div>

            {/* CTA */}
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary transition-colors">
              Enroll
              <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
