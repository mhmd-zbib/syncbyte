import { z } from "zod";

export const CourseLevelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

export const CourseInstructorSchema = z.object({
  name: z.string().nullish(),
  avatarUrl: z.string().url().nullish(),
});

export const CourseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  thumbnailUrl: z.string().nullish(),
  level: CourseLevelSchema,
  category: z.string().nullish(),
  language: z.string().nullish(),
  instructor: CourseInstructorSchema,
  durationMinutes: z.number().int().positive().nullish(),
  lessonCount: z.number().int().nonnegative().nullish(),
  enrolledCount: z.number().int().nonnegative(),
  ratingCount: z.number().int().nonnegative().nullish(),
  averageRating: z.number().min(0).nullish(),
  updatedAt: z.string().nullish(),
});

export const SortBySchema = z.enum(["newest", "popular", "rating"]);

export const CourseFiltersSchema = z.object({
  search: z.string().default(""),
  category: z.string().default("all"),
  level: z.union([CourseLevelSchema, z.literal("all")]).default("all"),
  sortBy: SortBySchema.default("newest"),
});

export const CoursesResponseSchema = z.object({
  content: z.array(CourseSchema),
  page: z.number().int(),
  size: z.number().int(),
  totalElements: z.number().int(),
  totalPages: z.number().int(),
  last: z.boolean(),
});
