import type { Metadata } from "next";
import { CourseGrid } from "@/modules/courses";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse our full library of courses across web development, data science, DevOps, mobile, and security.",
};

export default function CoursesPage() {
  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-50">
      <main className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold tracking-tight">Courses</h1>
            <p className="text-zinc-400 text-lg">
              Everything you need to level up — at your own pace.
            </p>
          </div>

          <CourseGrid />
        </div>
      </main>
    </div>
  );
}
