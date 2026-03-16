"use client";

import { CourseFilter } from "./course-filter";
import { CourseGrid } from "./course-grid";
import { useCourses } from "../hooks/use-courses";
import { useCoursesFilters } from "../hooks/use-courses-filters";
import { Skeleton } from "@/components/ui/skeleton";

export function CoursesContent() {
  const { data, isFetching } = useCourses();
  const { filters } = useCoursesFilters();

  const hasSearch = filters.search.trim() !== "";

  return (
    <div className="flex flex-col gap-8">
      {/* Page header */}
      <div className="space-y-1.5">
        {hasSearch ? (
          <>
            <h1 className="text-2xl font-bold tracking-tight">
              Results for &ldquo;{filters.search}&rdquo;
            </h1>
            <p className="text-sm text-muted-foreground">
              {isFetching ? (
                <Skeleton className="inline-block h-4 w-24" />
              ) : (
                <>{data?.totalElements ?? 0} courses found</>
              )}
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight">All Courses</h1>
            <p className="text-sm text-muted-foreground">
              Explore our full library of video courses across every major tech domain.
            </p>
          </>
        )}
      </div>

      <CourseFilter
        totalCount={data?.totalElements ?? 0}
        isFetching={isFetching}
      />
      <CourseGrid />
    </div>
  );
}
