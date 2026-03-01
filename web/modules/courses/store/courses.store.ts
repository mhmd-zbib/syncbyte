import { create } from "zustand";
import { DEFAULT_FILTERS } from "../types";
import type { CourseFilters } from "../types";

interface CoursesState {
  filters: CourseFilters;
  setFilters: (partial: Partial<CourseFilters>) => void;
  resetFilters: () => void;
}

export const useCoursesStore = create<CoursesState>((set) => ({
  filters: DEFAULT_FILTERS,

  setFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),

  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
}));
