import type {Metadata} from "next";
import {CourseGrid} from "@/modules/courses";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse our full library of courses across web development, data science, DevOps, mobile, and security.",
};

export default function CoursesPage() {
  return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50">

        {/* Ambient background */}
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
              className="absolute -top-32 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-blue-600/5 blur-[120px]"/>
          <div className="absolute top-1/3 right-0 h-[400px] w-[400px] rounded-full bg-violet-600/4 blur-[100px]"/>
        </div>

        {/* Page content */}
        <div className="relative pt-14">
          {/* Hero */}
          <div className="mx-auto max-w-7xl px-6 pt-14 pb-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse"/>
                <span className="text-xs font-medium text-blue-400 tracking-widest uppercase">
                Learning Hub
              </span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
                Explore{" "}
                <span
                    className="bg-gradient-to-r from-blue-400 via-blue-300 to-violet-400 bg-clip-text text-transparent">
                courses
              </span>
              </h1>
              <p className="text-zinc-500 text-base sm:text-lg max-w-lg leading-relaxed">
                Build real skills with hands-on courses taught by industry
                experts. At your own pace, on your own terms.
            </p>
          </div>
          </div>

          {/* Grid */}
          <div className="mx-auto max-w-7xl px-6 pb-24">
          <CourseGrid />
        </div>
        </div>
    </div>
  );
}
