import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteLesson } from "../apis/lessons.api";
import { LESSONS_QUERY_KEY } from "./use-lessons";

export function useDeleteLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteLesson(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LESSONS_QUERY_KEY, courseId] });
    },
  });
}
