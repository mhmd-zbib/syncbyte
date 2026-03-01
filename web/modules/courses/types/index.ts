import type { z } from "zod";
import type {
  CourseSchema,
  CourseFiltersSchema,
  CourseLevelSchema,
  CourseCategorySchema,
  SortBySchema,
  CourseInstructorSchema,
  CoursesResponseSchema,
} from "../schemas";

export type Course = z.infer<typeof CourseSchema>;
export type CourseLevel = z.infer<typeof CourseLevelSchema>;
export type CourseCategoryValue = z.infer<typeof CourseCategorySchema>;
export type CourseInstructor = z.infer<typeof CourseInstructorSchema>;
export type SortBy = z.infer<typeof SortBySchema>;
export type CourseFilters = z.infer<typeof CourseFiltersSchema>;
export type CoursesResponse = z.infer<typeof CoursesResponseSchema>;

export const DEFAULT_FILTERS: CourseFilters = {
  search: "",
  category: "all",
  level: "all",
  sortBy: "newest",
};

export const COURSE_CATEGORIES: {
  value: CourseFilters["category"];
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "web-dev", label: "Web Dev" },
  { value: "data-science", label: "Data Science" },
  { value: "devops", label: "DevOps" },
  { value: "mobile", label: "Mobile" },
  { value: "security", label: "Security" },
];

export const COURSE_LEVELS: { value: CourseLevel | "all"; label: string }[] = [
  { value: "all", label: "All levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];
