import { apiClient } from "@/lib/api-client";
import {
  CourseSchema,
  CoursesResponseSchema,
  CourseSuggestionsResponseSchema,
  CourseCreateResponseSchema,
} from "../schemas";
import type {
  CourseFilters,
  CoursesResponse,
  CourseSuggestion,
  Course,
  CourseCreateRequest,
  CourseCreateResponse,
  CourseUpdateRequest,
  CourseStatusUpdateRequest,
} from "../types";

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

export async function fetchCourseSuggestions(q: string): Promise<CourseSuggestion[]> {
  const { data } = await apiClient.get("/v1/courses/search/suggestions", {
    params: { q: q.trim() },
  });
  return CourseSuggestionsResponseSchema.parse(data);
}

export async function fetchCourseBySlug(slug: string): Promise<Course | null> {
  try {
    const { data } = await apiClient.get(`/v1/courses/${encodeURIComponent(slug)}`);
    return CourseSchema.parse(data);
  } catch {
    return null;
  }
}

export async function fetchMyCourses(): Promise<Course[]> {
  const { data } = await apiClient.get("/v1/courses/mine");
  return CourseSchema.array().parse(data);
}

export async function createCourse(payload: CourseCreateRequest): Promise<CourseCreateResponse> {
  const body = {
    ...payload,
    thumbnailUrl: payload.thumbnailUrl || undefined,
  };
  const { data } = await apiClient.post("/v1/courses", body);
  return CourseCreateResponseSchema.parse(data);
}

export async function updateCourse(courseId: string, payload: CourseUpdateRequest): Promise<Course> {
  const body = {
    ...payload,
    thumbnailUrl: payload.thumbnailUrl || undefined,
  };
  const { data } = await apiClient.patch(`/v1/courses/${courseId}`, body);
  return CourseSchema.parse(data);
}

export async function updateCourseStatus(courseId: string, payload: CourseStatusUpdateRequest): Promise<Course> {
  const { data } = await apiClient.patch(`/v1/courses/${courseId}/status`, payload);
  return CourseSchema.parse(data);
}
