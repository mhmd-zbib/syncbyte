"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseOverview } from "./course-overview";
import { CourseCurriculum } from "./course-curriculum";
import { EnrollCard } from "./enroll-card";
import type { Course } from "@/modules/courses/types";

interface CourseDetailClientProps {
  course: Course;
}

export function CourseDetailClient({ course }: CourseDetailClientProps) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10">
        {/* Main content */}
        <div>
          <Tabs defaultValue="overview">
            <TabsList className="mb-6 h-10 w-full justify-start rounded-xl border border-border bg-muted/40 p-1">
              <TabsTrigger
                value="overview"
                className="rounded-lg text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="curriculum"
                className="rounded-lg text-sm font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm"
              >
                Curriculum
                {course.lessonCount != null && course.lessonCount > 0 && (
                  <span className="ml-1.5 rounded-full bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-semibold">
                    {course.lessonCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <CourseOverview course={course} />
            </TabsContent>

            <TabsContent value="curriculum">
              <CourseCurriculum courseId={course.id} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div>
          <EnrollCard course={course} />
        </div>
      </div>
    </div>
  );
}
