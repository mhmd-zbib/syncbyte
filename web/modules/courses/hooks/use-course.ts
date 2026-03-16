import { useQuery } from "@tanstack/react-query";
import { fetchCourseBySlug } from "../apis/courses.api";
import type { Course } from "../types";

export const COURSE_QUERY_KEY = "course";

export function useCourse(slug: string) {
  return useQuery<Course | null>({
    queryKey: [COURSE_QUERY_KEY, slug],
    queryFn: () => fetchCourseBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60,
  });
}
