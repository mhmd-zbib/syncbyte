"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CourseFiltersSchema } from "../schemas";
import type { CourseFilters } from "../types";


export function useCoursesFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters: CourseFilters = CourseFiltersSchema.parse({
    search: searchParams.get("search") ?? "",
    category: searchParams.get("category") ?? "all",
    level: searchParams.get("level") ?? "all", 
    sortBy: searchParams.get("sortBy") ?? "newest",
  });

  const setFilters = useCallback(
    (partial: Partial<CourseFilters>) => {
      const next = { ...filters, ...partial };
      const params = new URLSearchParams();

      if (next.search) params.set("search", next.search);
      if (next.category !== "all") params.set("category", next.category);
      if (next.level !== "all") params.set("level", next.level);
      if (next.sortBy !== "newest") params.set("sortBy", next.sortBy);

      const qs = params.toString();
      router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [filters, pathname, router]
  );

  const resetFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  return { filters, setFilters, resetFilters };
}
