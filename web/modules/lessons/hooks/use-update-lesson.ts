import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateLesson } from "../apis/lessons.api";
import { LESSONS_QUERY_KEY } from "./use-lessons";
import type { LessonUpdate } from "../types";

export function useUpdateLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: LessonUpdate }) =>
      updateLesson(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LESSONS_QUERY_KEY, courseId] });
    },
  });
}
