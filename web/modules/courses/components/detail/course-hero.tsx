import Link from "next/link";
import Image from "next/image";
import { BookOpen, Clock, Star, Users, Globe, BarChart2, ChevronRight, BadgeCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Course } from "@/modules/courses/types";

const LEVEL_META: Record<string, { label: string; colorClass: string }> = {
  BEGINNER: { label: "Beginner", colorClass: "text-emerald-400" },
  INTERMEDIATE: { label: "Intermediate", colorClass: "text-amber-400" },
  ADVANCED: { label: "Advanced", colorClass: "text-rose-400" },
};

const CATEGORY_LABELS: Record<string, string> = {
  "web-dev": "Web Development",
  "data-science": "Data Science",
  devops: "DevOps",
  mobile: "Mobile Development",
  security: "Security",
};

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-zinc-600"
          }`}
        />
      ))}
    </span>
  );
}

interface CourseHeroProps {
  course: Course;
}

export function CourseHero({ course }: CourseHeroProps) {
  const instructorName = course.instructor.name ?? "Unknown";
  const levelMeta = LEVEL_META[course.level] ?? LEVEL_META.BEGINNER;
  const categoryLabel = course.category
    ? (CATEGORY_LABELS[course.category] ?? course.category)
    : null;

  return (
    <div className="bg-zinc-900 dark:bg-zinc-950 border-b border-zinc-800">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10 items-start">
          {/* Left: Course info */}
          <div className="space-y-5">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Link href="/courses" className="hover:text-zinc-200 transition-colors">
                Courses
              </Link>
              {categoryLabel && (
                <>
                  <ChevronRight className="h-3 w-3" />
                  <Link
                    href={`/courses?category=${course.category}`}
                    className="hover:text-zinc-200 transition-colors"
                  >
                    {categoryLabel}
                  </Link>
                </>
              )}
            </nav>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-snug">
              {course.title}
            </h1>

            {course.description && (
              <p className="text-zinc-300 leading-relaxed line-clamp-3 text-base">
                {course.description}
              </p>
            )}

            {/* Rating row */}
            {(course.averageRating ?? 0) > 0 && (
              <div className="flex items-center gap-2">
                <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs font-bold px-2">
                  {course.averageRating!.toFixed(1)}
                </Badge>
                <StarRating rating={course.averageRating!} />
                {course.ratingCount != null && (
                  <span className="text-xs text-zinc-400">
                    ({course.ratingCount.toLocaleString()} ratings)
                  </span>
                )}
                <span className="text-xs text-zinc-400">
                  {course.enrolledCount.toLocaleString()} students
                </span>
              </div>
            )}

            {/* Meta stats row */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {(course.averageRating ?? 0) === 0 && (
                <span className="flex items-center gap-1 text-zinc-300">
                  <Users className="h-4 w-4" />
                  {course.enrolledCount.toLocaleString()} students
                </span>
              )}
              {course.lessonCount != null && (
                <span className="flex items-center gap-1 text-zinc-300">
                  <BookOpen className="h-4 w-4" />
                  {course.lessonCount} lessons
                </span>
              )}
              {course.durationMinutes != null && (
                <span className="flex items-center gap-1 text-zinc-300">
                  <Clock className="h-4 w-4" />
                  {formatDuration(course.durationMinutes)} total
                </span>
              )}
              <span className={`flex items-center gap-1 font-medium ${levelMeta.colorClass}`}>
                <BarChart2 className="h-4 w-4" />
                {levelMeta.label}
              </span>
              {course.language && (
                <span className="flex items-center gap-1 text-zinc-300">
                  <Globe className="h-4 w-4" />
                  {course.language}
                </span>
              )}
            </div>

            {/* Instructor */}
            <div className="flex items-center gap-2.5">
              <Avatar className="h-8 w-8">
                <AvatarImage src={course.instructor.avatarUrl ?? undefined} alt={instructorName} />
                <AvatarFallback className="text-[11px] font-bold bg-zinc-700 text-zinc-200">
                  {instructorName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-sm text-zinc-400">
                Created by{" "}
                <span className="text-blue-400 font-medium hover:underline cursor-pointer">
                  {instructorName}
                </span>
              </div>
              <BadgeCheck className="h-4 w-4 text-blue-400 ml-0.5" />
            </div>
          </div>

          {/* Right: Thumbnail (desktop only, mobile shows below in EnrollCard) */}
          {course.thumbnailUrl && (
            <div className="hidden lg:block">
              <div className="relative aspect-video rounded-xl overflow-hidden border border-zinc-700 shadow-2xl">
                <Image
                  src={course.thumbnailUrl}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
