import type {Metadata} from "next";
import {Suspense} from "react";
import {Separator} from "@/components/ui/separator";
import {CoursesContent} from "./_components/courses-content";

export const metadata: Metadata = {
  title: "Courses — SyncByte",
  description:
    "Browse our full library of courses across web development, data science, DevOps, mobile, and security.",
};

export default function CoursesPage() {
  return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50">
        <div className="relative pt-14">
          <Separator className="bg-zinc-800/60"/>
          <div className="mx-auto max-w-7xl px-6 py-10 pb-28">
            <Suspense>
              <CoursesContent/>
            </Suspense>
        </div>
        </div>
    </div>
  );
}
