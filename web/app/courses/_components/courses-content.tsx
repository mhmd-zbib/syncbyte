"use client";

import { CourseFilter } from "@/modules/courses/components/course-filter";
import { CourseGrid } from "@/modules/courses/components/course-grid";
import { useCourses } from "@/modules/courses/hooks/use-courses";

/**
 * CoursesContent — client-only bridge between the Server Component page
 * and the two interactive pieces.
 *
 * Why this exists:
 *  - CourseFilter needs `totalCount` and `isFetching` from the active query.
 *  - CourseGrid reads the same React Query cache entry — no double fetch.
 *  - The page itself stays a pure Server Component (metadata, layout, SEO).
 */
export function CoursesContent() {
  const { data, isFetching } = useCourses();

  return (
    <div className="flex flex-col gap-8">
      <CourseFilter
        totalCount={data?.totalElements ?? 0}
        isFetching={isFetching}
      />
      <CourseGrid />
    </div>
  );
}

