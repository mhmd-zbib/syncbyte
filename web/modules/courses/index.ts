// ── Page-level components ────────────────────────────────────────────────────
export { CoursesContent } from "./components/courses-content";
export { CreateCoursePage } from "./components/create-course-page";

// ── Browse components ────────────────────────────────────────────────────────
export { CourseGrid } from "./components/course-grid";
export { CourseCard } from "./components/course-card";
export { CourseCardSkeleton } from "./components/course-card-skeleton";
export { CourseFilter } from "./components/course-filter";
export { CourseSearchSuggestions } from "./components/course-search-suggestions";
export { CreateCourseForm } from "./components/create-course-form";

// ── Detail components ────────────────────────────────────────────────────────
export { CourseHero } from "./components/detail/course-hero";
export { CourseOverview } from "./components/detail/course-overview";
export { CourseCurriculum } from "./components/detail/course-curriculum";
export { CourseDetailClient } from "./components/detail/course-detail-client";
export { EnrollCard } from "./components/detail/enroll-card";

// ── API ──────────────────────────────────────────────────────────────────────
export {
  fetchCourses,
  fetchCourseSuggestions,
  fetchCourseBySlug,
  fetchMyCourses,
  createCourse,
  updateCourse,
  updateCourseStatus,
} from "./apis/courses.api";

// ── Hooks ────────────────────────────────────────────────────────────────────
export { useCourses, COURSES_QUERY_KEY } from "./hooks/use-courses";
export { useCourseSuggestions, SUGGESTIONS_QUERY_KEY } from "./hooks/use-course-suggestions";
export { useCourse, COURSE_QUERY_KEY } from "./hooks/use-course";
export { useCreateCourse } from "./hooks/use-create-course";
export { useMyCourses, MY_COURSES_QUERY_KEY } from "./hooks/use-my-courses";
export { useUpdateCourse } from "./hooks/use-update-course";
export { useUpdateCourseStatus } from "./hooks/use-update-course-status";

// ── Types ────────────────────────────────────────────────────────────────────
export type {
  Course,
  CourseFilters,
  CourseLevel,
  CourseStatus,
  SortBy,
  CoursesResponse,
  CourseSuggestion,
  CourseCreateRequest,
  CourseCreateResponse,
  CourseUpdateRequest,
  CourseStatusUpdateRequest,
} from "./types";
export { COURSE_CATEGORIES, COURSE_LEVELS, DEFAULT_FILTERS } from "./types";

// ── Schemas ──────────────────────────────────────────────────────────────────
export {
  CourseSchema,
  CourseFiltersSchema,
  CoursesResponseSchema,
  CourseCreateRequestSchema,
  CourseUpdateRequestSchema,
} from "./schemas";
