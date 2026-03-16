"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  BookOpen,
  Loader2,
  Users,
  LayoutGrid,
  FileCheck,
  FilePen,
  Eye,
  EyeOff,
  Star,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/store/auth.store";
import { useMyCourses } from "@/modules/courses/hooks/use-my-courses";
import { useUpdateCourseStatus } from "@/modules/courses/hooks/use-update-course-status";
import type { Course } from "@/modules/courses/types";

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 p-4 border border-border rounded-xl bg-card">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted shrink-0">
        <Icon className="h-4 w-4 text-foreground" />
      </div>
      <div>
        <p className="text-xl font-bold leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{label}</p>
      </div>
    </div>
  );
}

function CourseRow({ course }: { course: Course }) {
  const updateStatus = useUpdateCourseStatus(course.id);
  const isPublished = course.status === "PUBLISHED";

  function handleToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    updateStatus.mutate({ status: isPublished ? "DRAFT" : "PUBLISHED" });
  }

  return (
    <div className="flex items-center gap-4 px-6 py-4 hover:bg-muted/30 transition-colors border-b border-border last:border-b-0">
      {/* Thumbnail */}
      <div className="w-[100px] h-[60px] rounded-md bg-muted shrink-0 overflow-hidden border border-border">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-muted-foreground/40" />
          </div>
        )}
      </div>

      {/* Title + meta */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-snug truncate">{course.title}</p>
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <Badge
            variant={isPublished ? "default" : "secondary"}
            className="text-[10px] px-1.5 h-4"
          >
            {isPublished ? "Published" : "Draft"}
          </Badge>
          {course.level && (
            <span className="text-[11px] text-muted-foreground capitalize">
              {course.level.toLowerCase()}
            </span>
          )}
          {course.category && (
            <span className="text-[11px] text-muted-foreground">· {course.category}</span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="hidden md:flex items-center gap-8 text-xs text-muted-foreground shrink-0">
        <div className="text-center min-w-[48px]">
          <p className="text-sm font-semibold text-foreground">
            {(course.enrolledCount ?? 0).toLocaleString()}
          </p>
          <p className="mt-0.5">Students</p>
        </div>
        <div className="text-center min-w-[48px]">
          <p className="text-sm font-semibold text-foreground">{course.lessonCount ?? 0}</p>
          <p className="mt-0.5">Lessons</p>
        </div>
        {(course.averageRating ?? 0) > 0 && (
          <div className="text-center min-w-[40px]">
            <p className="text-sm font-semibold text-amber-500 flex items-center gap-0.5">
              <Star className="h-3 w-3 fill-amber-400" />
              {course.averageRating!.toFixed(1)}
            </p>
            <p className="mt-0.5">Rating</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          size="sm"
          variant="outline"
          onClick={handleToggle}
          disabled={updateStatus.isPending}
          className="hidden sm:flex"
        >
          {updateStatus.isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : isPublished ? (
            <>
              <EyeOff className="h-3.5 w-3.5 mr-1.5" />
              Unpublish
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 mr-1.5" />
              Publish
            </>
          )}
        </Button>
        <Button asChild size="sm">
          <Link href={`/teach/courses/${course.id}`}>
            Edit
            <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function TeachDashboard() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: courses = [], isLoading } = useMyCourses();

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  const published = courses.filter((c) => c.status === "PUBLISHED").length;
  const drafts = courses.filter((c) => c.status === "DRAFT").length;
  const totalStudents = courses.reduce((sum, c) => sum + (c.enrolledCount ?? 0), 0);

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />

      {/* Header */}
      <div className="border-b border-border">
        <div className="mx-auto max-w-6xl px-6 py-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">
              Instructor
            </p>
            <h1 className="text-2xl font-bold tracking-tight">Courses</h1>
          </div>
          <Button asChild className="gap-1.5 shrink-0">
            <Link href="/teach/courses/new">
              <Plus className="h-4 w-4" />
              New course
            </Link>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-8 space-y-8">
        {/* Stats */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon={LayoutGrid} value={courses.length} label="Total courses" />
            <StatCard icon={FileCheck} value={published} label="Published" />
            <StatCard icon={FilePen} value={drafts} label="Drafts" />
            <StatCard
              icon={Users}
              value={totalStudents.toLocaleString()}
              label="Total students"
            />
          </div>
        )}

        {/* Courses list */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Your courses</h2>
            {!isLoading && courses.length > 0 && (
              <span className="text-xs text-muted-foreground">{courses.length} total</span>
            )}
          </div>

          {isLoading ? (
            <div className="border border-border rounded-xl overflow-hidden divide-y divide-border">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-6 py-4">
                  <Skeleton className="w-[100px] h-[60px] rounded-md shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-8 w-20 shrink-0" />
                </div>
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="border border-dashed border-border rounded-2xl py-24 text-center space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted border border-border mx-auto">
                <BookOpen className="h-6 w-6 text-muted-foreground/60" />
              </div>
              <div className="space-y-1.5">
                <p className="font-semibold">No courses yet</p>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Create your first course and start sharing your knowledge.
                </p>
              </div>
              <Button asChild className="gap-1.5">
                <Link href="/teach/courses/new">
                  <Plus className="h-4 w-4" />
                  Create a course
                </Link>
              </Button>
            </div>
          ) : (
            <div className="border border-border rounded-xl overflow-hidden">
              {courses.map((course) => (
                <CourseRow key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
