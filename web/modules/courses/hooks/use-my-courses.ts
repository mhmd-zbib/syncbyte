import { useQuery } from "@tanstack/react-query";
import { fetchMyCourses } from "../apis/courses.api";
import { useAuthStore } from "@/store/auth.store";

export const MY_COURSES_QUERY_KEY = "my-courses";

export function useMyCourses() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: [MY_COURSES_QUERY_KEY],
    queryFn: fetchMyCourses,
    enabled: isAuthenticated,
    staleTime: 30_000,
  });
}
