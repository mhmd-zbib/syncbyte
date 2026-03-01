import {useQuery} from "@tanstack/react-query";
import {fetchCourses} from "../apis/courses.api";
import {useCoursesStore} from "../store/courses.store";

export const COURSES_QUERY_KEY = "courses";

export function useCourses() {
    const filters = useCoursesStore((state) => state.filters);

    return useQuery({
        queryKey: [COURSES_QUERY_KEY, filters],
        queryFn: () => fetchCourses(filters),
        staleTime: 1000 * 30,
        placeholderData: (prev) => prev,
    });
}
