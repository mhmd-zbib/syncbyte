import { z } from "zod";

export const CourseLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);

export const CourseCategorySchema = z.enum([
  "web-dev",
  "data-science",
  "devops",
  "mobile",
  "security",
]);

export const CourseInstructorSchema = z.object({
  name: z.string(),
  avatarUrl: z.string().url().optional(),
});

export const CourseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  thumbnailUrl: z.string().url().optional(),
  category: CourseCategorySchema,
  level: CourseLevelSchema,
  instructor: CourseInstructorSchema,
  durationMinutes: z.number().int().positive(),
  lessonCount: z.number().int().positive(),
  enrolledCount: z.number().int().nonnegative(),
  rating: z.number().min(0).max(5),
  updatedAt: z.string(),
});

export const SortBySchema = z.enum(["newest", "popular", "rating"]);

export const CourseFiltersSchema = z.object({
  search: z.string().default(""),
  category: z
    .union([CourseCategorySchema, z.literal("all")])
    .default("all"),
  level: z
    .union([CourseLevelSchema, z.literal("all")])
    .default("all"),
  sortBy: SortBySchema.default("newest"),
});

export const CoursesResponseSchema = z.object({
  courses: z.array(CourseSchema),
  total: z.number().int(),
});
