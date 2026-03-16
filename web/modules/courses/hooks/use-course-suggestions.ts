"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { fetchCourseSuggestions } from "../apis/courses.api";

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export const SUGGESTIONS_QUERY_KEY = "course-suggestions";

export function useCourseSuggestions(query: string) {
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const enabled = debouncedQuery.trim().length >= MIN_QUERY_LENGTH;

  return useQuery({
    queryKey: [SUGGESTIONS_QUERY_KEY, debouncedQuery],
    queryFn: () => fetchCourseSuggestions(debouncedQuery),
    enabled,
    staleTime: 30_000,
    placeholderData: enabled ? undefined : [],
  });
}

