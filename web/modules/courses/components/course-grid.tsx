"use client";

import { BookOpen, RefreshCw, SearchX } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { useCourses } from "../hooks/use-courses";
import { useCoursesFilters } from "../hooks/use-courses-filters";
import { CourseCard } from "./course-card";
import { CourseCardSkeleton } from "./course-card-skeleton";

const SKELETON_COUNT = 9;

export function CourseGrid() {
  const { data, isLoading, isError } = useCourses();
  const { filters, resetFilters } = useCoursesFilters();

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.level !== "all" ||
    filters.sortBy !== "newest";

  if (isError) {
    return (
      <ErrorState
        icon={RefreshCw}
        title="Failed to load courses"
        description="Something went wrong on our end. Please refresh the page."
        onRetry={() => window.location.reload()}
        retryLabel="Refresh"
      />
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <CourseCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!data?.content.length) {
    return (
      <EmptyState
        icon={SearchX}
        title="No courses found"
        description={
          hasActiveFilters
            ? "Try adjusting your filters or clearing your search."
            : "No courses have been published yet."
        }
        action={
          hasActiveFilters
            ? { label: "Clear all filters", onClick: resetFilters }
            : undefined
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.content.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {data.last === false && (
        <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2">
          <BookOpen className="h-3.5 w-3.5" />
          Showing {data.content.length} of {data.totalElements} courses
        </p>
      )}
    </div>
  );
}
