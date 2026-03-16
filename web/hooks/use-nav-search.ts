"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";


export function useNavSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isCoursesPage = pathname === "/courses";
  const urlSearch = isCoursesPage ? (searchParams.get("search") ?? "") : "";

  const [value, setValue] = useState(urlSearch);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const prevSearchRef = useRef(urlSearch);

  useEffect(() => {
    if (prevSearchRef.current !== urlSearch) {
      prevSearchRef.current = urlSearch;
      Promise.resolve().then(() => setValue(urlSearch));
    }
  }, [urlSearch]);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    setSuggestionsOpen(true);
  }, []);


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
