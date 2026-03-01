"use client";

import { useCourses } from "../hooks/use-courses";
import { CourseCard } from "./course-card";
import { CourseCardSkeleton } from "./course-card-skeleton";
import { CourseFilter } from "./course-filter";

const SKELETON_COUNT = 6;

export function CourseGrid() {
  const { data, isLoading, isFetching, isError } = useCourses();

  return (
    <div className="flex flex-col gap-8">
      <CourseFilter
        totalCount={data?.totalElements ?? 0}
        isFetching={isFetching}
      />

      {isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
          <p className="text-zinc-300 text-base font-medium">
            Something went wrong
          </p>
          <p className="text-zinc-600 text-sm">
            Failed to load courses. Please try again.
          </p>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <CourseCardSkeleton key={i} />
          ))}
        </div>
      ) : data?.content.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
          <p className="text-zinc-300 text-base font-medium">No courses found</p>
          <p className="text-zinc-600 text-sm">
            Try adjusting your filters or search term
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data?.content.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
