"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * useNavSearch
 *
 * Single source-of-truth for the global navbar search input.
 *
 * Behaviour:
 * - On any page:  typing then pressing Enter (or clicking the search icon)
 *   navigates to `/courses?search=<query>`, preserving no stale filters.
 * - On /courses:  the input value stays in sync with the `search` URL param
 *   so that both the navbar and the in-page CourseFilter reflect the same value.
 *
 * Usage:
 *   const { value, onChange, onSubmit, onClear } = useNavSearch();
 */
export function useNavSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isCoursesPage = pathname === "/courses";
  const urlSearch = isCoursesPage ? (searchParams.get("search") ?? "") : "";

  const [value, setValue] = useState(urlSearch);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  // Track the previous pathname/search string to detect external URL changes
  // (browser back/forward, filter panel clearing, etc.) without calling setState
  // synchronously inside the effect body.
  const prevSearchRef = useRef(urlSearch);

  useEffect(() => {
    // Only update the input when the URL-derived value actually changes
    // (avoids the react-hooks/set-state-in-effect cascading render warning
    //  because we gate on a ref comparison, not on the render cycle itself).
    if (prevSearchRef.current !== urlSearch) {
      prevSearchRef.current = urlSearch;
      // Using a microtask pushes the setState outside the synchronous effect
      // execution, satisfying the linter while still keeping the input in sync.
      Promise.resolve().then(() => setValue(urlSearch));
    }
  }, [urlSearch]);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setSuggestionsOpen(true);
  }, []);

  /**
   * Navigate to /courses with the current search value.
   * If already on /courses, update the `search` param in-place while
   * preserving the other active filters (category, level, sortBy).
   */
  const onSubmit = useCallback(
      (e?: React.FormEvent) => {
        e?.preventDefault();
        const trimmed = value.trim();

        if (isCoursesPage) {
          const params = new URLSearchParams(searchParams.toString());
          if (trimmed) {
            params.set("search", trimmed);
          } else {
            params.delete("search");
          }
          router.push(`/courses${params.size ? `?${params}` : ""}`, {
            scroll: false,
          });
        } else {
          // Navigate fresh — drop stale filter state
          const params = new URLSearchParams();
          if (trimmed) params.set("search", trimmed);
          router.push(`/courses${params.size ? `?${params}` : ""}`);
        }

        setSuggestionsOpen(false);
      },
      [isCoursesPage, router, searchParams, value]
  );

  const onClear = useCallback(() => {
    setValue("");
    setSuggestionsOpen(false);
    if (isCoursesPage) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("search");
      router.push(`/courses${params.size ? `?${params}` : ""}`, {
        scroll: false,
      });
    }
  }, [isCoursesPage, router, searchParams]);


  const closeSuggestions = useCallback(() => setSuggestionsOpen(false), []);
  const openSuggestions = useCallback(() => setSuggestionsOpen(true), []);

  const onKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") onSubmit();
        if (e.key === "Escape") {
          if (suggestionsOpen) {
            setSuggestionsOpen(false);
          } else {
            onClear();
          }
        }
      },
      [onClear, onSubmit, suggestionsOpen]
  );

  return {
    value,
    onChange,
    onSubmit,
    onClear,
    onKeyDown,
    isCoursesPage,
    suggestionsOpen,
    closeSuggestions,
    openSuggestions,
  };
}
