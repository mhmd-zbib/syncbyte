import type { z } from "zod";
import type {
  CourseSchema,
  CourseFiltersSchema,
  CourseLevelSchema,
  CourseInstructorSchema,
  CoursesResponseSchema,
  SortBySchema,
} from "../schemas";

export type Course = z.infer<typeof CourseSchema>;
export type CourseLevel = z.infer<typeof CourseLevelSchema>;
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

export const COURSE_CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "web-dev", label: "Web Dev" },
  { value: "data-science", label: "Data Science" },
  { value: "devops", label: "DevOps" },
  { value: "mobile", label: "Mobile" },
  { value: "security", label: "Security" },
];

export const COURSE_LEVELS: { value: CourseFilters["level"]; label: string }[] =
  [
    { value: "all", label: "All levels" },
    { value: "BEGINNER", label: "Beginner" },
    { value: "INTERMEDIATE", label: "Intermediate" },
    { value: "ADVANCED", label: "Advanced" },
  ];
