"use client";

import {useEffect, useState} from "react";
import {Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group";
import {useCoursesStore} from "../store/courses.store";
import type {CourseFilters} from "../types";
import {COURSE_CATEGORIES, COURSE_LEVELS} from "../types";

interface CourseFilterProps {
    totalCount: number;
    isFetching: boolean;
}

export function CourseFilter({totalCount, isFetching}: CourseFilterProps) {
    const {filters, setFilters} = useCoursesStore();

    // Local search state — debounced before hitting the store/API
    const [searchInput, setSearchInput] = useState(filters.search);

    useEffect(() => {
        const timer = setTimeout(() => {
            setFilters({search: searchInput});
        }, 400);
        return () => clearTimeout(timer);
    }, [searchInput, setFilters]);

    // Keep local input in sync if store is reset externally
    useEffect(() => {
        setSearchInput(filters.search);
    }, [filters.search]);

    return (
        <div className="flex flex-col gap-4">
            {/* Row 1: search + selects */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 pointer-events-none"/>
                    <Input
                        placeholder="Search courses..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        className="pl-9 bg-zinc-900/60 border-zinc-800 text-zinc-50 placeholder:text-zinc-500 focus-visible:border-zinc-600 focus-visible:ring-0"
                    />
                </div>

                <div className="flex gap-2">
                    <Select
                        value={filters.level}
                        onValueChange={(v) =>
                            setFilters({level: v as CourseFilters["level"]})
                        }
                    >
                        <SelectTrigger
                            className="bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-600 focus:ring-0 w-[140px]">
                            <SelectValue placeholder="Level"/>
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-50">
                            {COURSE_LEVELS.map(({value, label}) => (
                                <SelectItem
                                    key={value}
                                    value={value}
                                    className="focus:bg-zinc-800 focus:text-zinc-50"
                                >
                                    {label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.sortBy}
                        onValueChange={(v) =>
                            setFilters({sortBy: v as CourseFilters["sortBy"]})
                        }
                    >
                        <SelectTrigger
                            className="bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:border-zinc-600 focus:ring-0 w-[140px]">
                            <SelectValue placeholder="Sort by"/>
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-50">
                            <SelectItem value="newest" className="focus:bg-zinc-800 focus:text-zinc-50">
                                Newest
                            </SelectItem>
                            <SelectItem value="popular" className="focus:bg-zinc-800 focus:text-zinc-50">
                                Most popular
                            </SelectItem>
                            <SelectItem value="rating" className="focus:bg-zinc-800 focus:text-zinc-50">
                                Top rated
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Row 2: category pills + count */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <ToggleGroup
                    type="single"
                    value={filters.category}
                    onValueChange={(v) => {
                        if (v) setFilters({category: v as CourseFilters["category"]});
                    }}
                    className="flex-wrap justify-start gap-2"
                >
                    {COURSE_CATEGORIES.map(({value, label}) => (
                        <ToggleGroupItem
                            key={value}
                            value={value}
                            className="rounded-full border border-zinc-800 bg-zinc-900/60 text-zinc-400 text-xs px-4 h-8 hover:bg-zinc-800 hover:text-zinc-50 data-[state=on]:bg-zinc-100 data-[state=on]:text-zinc-950 data-[state=on]:border-transparent transition-all"
                        >
                            {label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>

                <span className="text-sm text-zinc-500 shrink-0 sm:ml-4 tabular-nums">
          {isFetching ? "…" : `${totalCount} course${totalCount !== 1 ? "s" : ""}`}
        </span>
            </div>
        </div>
    );
}
