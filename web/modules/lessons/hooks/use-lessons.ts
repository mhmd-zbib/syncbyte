import { useQuery } from "@tanstack/react-query";
import { fetchLessons } from "../apis/lessons.api";
import type { Lesson } from "../types";

export const LESSONS_QUERY_KEY = "lessons";

export function useLessons(courseId: string) {
  return useQuery<Lesson[]>({
    queryKey: [LESSONS_QUERY_KEY, courseId],
    queryFn: () => fetchLessons(courseId),
    enabled: !!courseId,
    staleTime: 1000 * 30,
  });
}
