"use client";

import Image from "next/image";
import Link from "next/link";
import { BookOpen, Star, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourseSuggestions } from "../hooks/use-course-suggestions";
import type { CourseSuggestion } from "../types";

const CATEGORY_LABELS: Record<string, string> = {
  "web-dev": "Web Dev",
  "data-science": "Data Science",
  devops: "DevOps",
  mobile: "Mobile",
  security: "Security",
};

function formatEnrolled(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
}

// ── Suggestion item ───────────────────────────────────────────────────────────

interface SuggestionItemProps {
  suggestion: CourseSuggestion;
  onClose: () => void;
}

function SuggestionItem({ suggestion, onClose }: SuggestionItemProps) {
  const categoryLabel = suggestion.category
    ? (CATEGORY_LABELS[suggestion.category] ?? suggestion.category)
    : null;

  const hasMeta =
    (suggestion.averageRating && suggestion.averageRating > 0) ||
    suggestion.enrolledCount > 0;

  return (
    <Link
      href={`/courses/${suggestion.slug}`}
      onClick={onClose}
      className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors group"
    >
      {/* Thumbnail */}
      <div className="relative h-10 w-16 shrink-0 rounded overflow-hidden bg-muted">
        {suggestion.thumbnailUrl ? (
          <Image
            src={suggestion.thumbnailUrl}
            alt={suggestion.title}
            fill
            className="object-cover"
            sizes="64px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <BookOpen className="h-4 w-4 text-muted-foreground/50" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col min-w-0 flex-1 gap-0.5">
        <span className="text-xs font-medium text-foreground line-clamp-1">
          {suggestion.title}
        </span>
        <div className="flex items-center gap-2 text-muted-foreground">
          {categoryLabel && (
            <span className="text-[10px]">{categoryLabel}</span>
          )}
          {categoryLabel && hasMeta && (
            <span className="text-[10px] opacity-40">·</span>
          )}
          {suggestion.enrolledCount > 0 && (
            <span className="flex items-center gap-0.5 text-[10px]">
              <TrendingUp className="h-2.5 w-2.5" />
              {formatEnrolled(suggestion.enrolledCount)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ── Skeleton rows ─────────────────────────────────────────────────────────────

function SuggestionSkeleton() {
  return (
    <div className="flex flex-col gap-1 p-2">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2">
          <Skeleton className="h-10 w-16 rounded shrink-0" />
          <div className="flex flex-col gap-1.5 flex-1">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-2.5 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export interface CourseSearchSuggestionsProps {
  query: string;
  onClose: () => void;
}

export function CourseSearchSuggestions({
  query,
  onClose,
}: CourseSearchSuggestionsProps) {
  const { data: suggestions, isLoading } = useCourseSuggestions(query);

  if (query.trim().length < 2) return null;

  return (
    <>
      {/* Backdrop — closes dropdown on outside click */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg border border-border bg-popover shadow-xl overflow-hidden">
        {isLoading ? (
          <SuggestionSkeleton />
        ) : !suggestions?.length ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-muted-foreground">
              No results for &ldquo;{query}&rdquo;
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 p-2 max-h-80 overflow-y-auto">
            {suggestions.map((s) => (
              <SuggestionItem key={s.id} suggestion={s} onClose={onClose} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
