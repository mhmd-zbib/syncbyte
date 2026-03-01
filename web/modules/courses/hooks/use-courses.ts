import { useQuery } from "@tanstack/react-query";
import { fetchCourses } from "../apis/courses.api";
import { useCoursesFilters } from "./use-courses-filters";

export const COURSES_QUERY_KEY = "courses";

export function useCourses() {
  const { filters } = useCoursesFilters();

  return useQuery({
    queryKey: [COURSES_QUERY_KEY, filters],
    queryFn: () => fetchCourses(filters),
    staleTime: 1000 * 30,
    placeholderData: (prev) => prev,
  });
}
