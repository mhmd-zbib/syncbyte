import { apiClient } from "@/lib/api-client";
import { CoursesResponseSchema } from "../schemas";
import type { CourseFilters, CoursesResponse } from "../types";

const SORT_MAP: Record<
  CourseFilters["sortBy"],
  { sortBy: string; sortDir: string }
> = {
  newest: { sortBy: "updatedAt", sortDir: "desc" },
  popular: { sortBy: "enrolledCount", sortDir: "desc" },
  rating: { sortBy: "averageRating", sortDir: "desc" },
};

export async function fetchCourses(
  filters: CourseFilters
): Promise<CoursesResponse> {
  const { search, category, level, sortBy } = filters;
  const sort = SORT_MAP[sortBy];

  const params = {
    ...(search.trim() && { search: search.trim() }),
    ...(level !== "all" && { level }),
    ...(category !== "all" && { category }),
    ...sort,
  };

  const { data } = await apiClient.get("/v1/courses", { params });
  return CoursesResponseSchema.parse(data);
}
