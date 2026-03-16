import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCourse } from "../apis/courses.api";
import { MY_COURSES_QUERY_KEY } from "./use-my-courses";
import type { CourseUpdateRequest } from "../types";

export function useUpdateCourse(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CourseUpdateRequest) => updateCourse(courseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_COURSES_QUERY_KEY] });
    },
  });
}
