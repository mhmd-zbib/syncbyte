import { CoursesResponseSchema } from "../schemas";
import type { CourseFilters, CoursesResponse } from "../types";
import { COURSES } from "../data/courses";

/**
 * Simulates a server-side filtered & sorted API call.
 * Replace the body with a real fetch() when the backend is ready.
 */
export async function fetchCourses(
  filters: CourseFilters
): Promise<CoursesResponse> {
  // Simulate network latency
  await new Promise((r) => setTimeout(r, 400));

  let result = [...COURSES];

  if (filters.search.trim()) {
    const q = filters.search.toLowerCase();
    result = result.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.instructor.name.toLowerCase().includes(q)
    );
  }

  if (filters.category !== "all") {
    result = result.filter((c) => c.category === filters.category);
  }

  if (filters.level !== "all") {
    result = result.filter((c) => c.level === filters.level);
  }

  switch (filters.sortBy) {
    case "popular":
      result.sort((a, b) => b.enrolledCount - a.enrolledCount);
      break;
    case "rating":
      result.sort((a, b) => b.rating - a.rating);
      break;
    case "newest":
    default:
      result.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  }

  const payload = { courses: result, total: result.length };

  // Validate shape before returning
  return CoursesResponseSchema.parse(payload);
}
