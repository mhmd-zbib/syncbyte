"use client";

import { useRef } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useCoursesFilters } from "../hooks/use-courses-filters";
import type { CourseFilters } from "../types";
import { COURSE_CATEGORIES, COURSE_LEVELS } from "../types";

interface CourseFilterProps {
  totalCount: number;
  isFetching: boolean;
}

export function CourseFilter({ totalCount, isFetching }: CourseFilterProps) {
  const { filters, setFilters, resetFilters } = useCoursesFilters();
  const searchRef = useRef<HTMLInputElement>(null);

  const activeCount = [
    filters.category !== "all",
    filters.level !== "all",
    filters.sortBy !== "newest",
  ].filter(Boolean).length;

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFilters({ search: searchRef.current?.value.trim() ?? "" });
  }

  function handleSearchClear() {
    setFilters({ search: "" });
    if (searchRef.current) searchRef.current.value = "";
    searchRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Mobile-only inline search */}
      <form onSubmit={handleSearchSubmit} role="search" className="relative sm:hidden flex items-center">
        <Button
          type="submit"
          variant="ghost"
          size="icon"
          aria-label="Search"
          className="absolute left-0 h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-transparent"
        >
          <Search className="h-4 w-4" />
        </Button>
        <Input
          ref={searchRef}
          type="search"
          defaultValue={filters.search}
          key={filters.search}
          placeholder="Search courses…"
          autoComplete="off"
          className="h-9 pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.search && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleSearchClear}
            className="absolute right-0 h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}
      </form>

      {/* Controls row */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          {/* Filters label + active count badge */}
          <div className="flex items-center gap-1.5 text-muted-foreground mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="text-xs font-medium hidden sm:inline">Filters</span>
            {activeCount > 0 && (
              <Badge className="h-4 w-4 p-0 flex items-center justify-center rounded-full text-[9px] font-bold">
                {activeCount}
              </Badge>
            )}
          </div>

          <Select
            value={filters.level}
            onValueChange={(v) => setFilters({ level: v as CourseFilters["level"] })}
          >
            <SelectTrigger className="h-8 px-3 text-xs w-auto gap-1.5">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              {COURSE_LEVELS.map(({ value, label }) => (
                <SelectItem key={value} value={value} className="text-xs">
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.sortBy}
            onValueChange={(v) => setFilters({ sortBy: v as CourseFilters["sortBy"] })}
          >
            <SelectTrigger className="h-8 px-3 text-xs w-auto gap-1.5">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest" className="text-xs">Newest</SelectItem>
              <SelectItem value="popular" className="text-xs">Most popular</SelectItem>
              <SelectItem value="rating" className="text-xs">Top rated</SelectItem>
            </SelectContent>
          </Select>

          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1"
            >
              <X className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>

        {/* Result count */}
        <span className="text-xs text-muted-foreground tabular-nums shrink-0">
          {isFetching ? (
            <Skeleton className="inline-block w-16 h-3" />
          ) : (
            <>
              <span className="text-foreground font-medium">{totalCount}</span>
              {" "}course{totalCount !== 1 ? "s" : ""}
            </>
          )}
        </span>
      </div>

      {/* Category pills */}
      <ToggleGroup
        type="single"
        value={filters.category}
        onValueChange={(v) => {
          if (v) setFilters({ category: v as CourseFilters["category"] });
        }}
        className="flex-wrap justify-start gap-1.5"
      >
        {COURSE_CATEGORIES.map(({ value, label }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            className="rounded-full border border-border bg-transparent text-muted-foreground text-xs font-medium px-3.5 h-7 hover:border-border/80 hover:text-foreground hover:bg-accent data-[state=on]:border-primary/40 data-[state=on]:bg-primary/10 data-[state=on]:text-primary transition-all duration-150"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      {/* Active search + level chips */}
      {(filters.search || filters.level !== "all") && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">Active:</span>
          {filters.search && (
            <Badge
              variant="outline"
              className="gap-1.5 cursor-pointer pr-1.5"
              onClick={() => setFilters({ search: "" })}
            >
              &ldquo;{filters.search}&rdquo;
              <X className="h-2.5 w-2.5 text-muted-foreground" />
            </Badge>
          )}
          {filters.level !== "all" && (
            <Badge
              variant="outline"
              className="gap-1.5 cursor-pointer pr-1.5"
              onClick={() => setFilters({ level: "all" })}
            >
              {COURSE_LEVELS.find((l) => l.value === filters.level)?.label}
              <X className="h-2.5 w-2.5 text-muted-foreground" />
            </Badge>
          )}
        </div>
      )}

      <Separator />
    </div>
  );
}
