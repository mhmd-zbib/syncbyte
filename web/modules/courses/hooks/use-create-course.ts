import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCourse } from "../apis/courses.api";
import { COURSES_QUERY_KEY } from "./use-courses";
import type { CourseCreateRequest } from "../types";

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CourseCreateRequest) => createCourse(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [COURSES_QUERY_KEY] });
    },
  });
}
