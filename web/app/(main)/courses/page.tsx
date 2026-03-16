import type { Metadata } from "next";
import { Suspense } from "react";
import { Separator } from "@/components/ui/separator";
import { CoursesContent } from "@/modules/courses";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse our full library of courses across web development, data science, DevOps, mobile, and security.",
};

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />
      <div className="mx-auto max-w-7xl px-6 py-10 pb-28">
        <Suspense>
          <CoursesContent />
        </Suspense>
      </div>
    </div>
  );
}
