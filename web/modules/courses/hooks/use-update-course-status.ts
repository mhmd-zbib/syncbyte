import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCourseStatus } from "../apis/courses.api";
import { MY_COURSES_QUERY_KEY } from "./use-my-courses";
import type { CourseStatusUpdateRequest } from "../types";

export function useUpdateCourseStatus(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CourseStatusUpdateRequest) => updateCourseStatus(courseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [MY_COURSES_QUERY_KEY] });
    },
  });
}
