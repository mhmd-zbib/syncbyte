import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLesson } from "../apis/lessons.api";
import { LESSONS_QUERY_KEY } from "./use-lessons";
import type { LessonCreate } from "../types";

export function useCreateLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LessonCreate) => createLesson(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LESSONS_QUERY_KEY, courseId] });
    },
  });
}
