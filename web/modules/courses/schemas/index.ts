import { z } from "zod";

export const CourseLevelSchema = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]);

export const CourseInstructorSchema = z.object({
  name: z.string().nullish(),
  avatarUrl: z.string().url().nullish(),
});

export const CourseStatusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const CourseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  status: CourseStatusSchema.nullish(),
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

export const CourseSuggestionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  thumbnailUrl: z.string().nullish(),
  category: z.string().nullish(),
  enrolledCount: z.number().int().nonnegative(),
  averageRating: z.number().min(0).nullish(),
});

export const CourseSuggestionsResponseSchema = z.array(CourseSuggestionSchema);

export const CoursesResponseSchema = z.object({
  content: z.array(CourseSchema),
  page: z.number().int(),
  size: z.number().int(),
  totalElements: z.number().int(),
  totalPages: z.number().int(),
  last: z.boolean(),
});

export const CourseCreateRequestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(2000).optional(),
  level: CourseLevelSchema,
  category: z.string().optional(),
  language: z.string().optional(),
  durationMinutes: z.number().int().positive().optional(),
  thumbnailUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

export const CourseCreateResponseSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  status: z.string().optional(),
});

export const CourseUpdateRequestSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200).optional(),
  description: z.string().max(2000).optional(),
  level: CourseLevelSchema.optional(),
  category: z.string().optional(),
  language: z.string().optional(),
  thumbnailUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  durationMinutes: z.number().int().positive().optional(),
});

export const CourseStatusUpdateRequestSchema = z.object({
  status: CourseStatusSchema,
});
