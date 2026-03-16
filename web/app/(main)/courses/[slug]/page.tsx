import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchCourseBySlug } from "@/modules/courses";
import { CourseHero, CourseDetailClient } from "@/modules/courses";

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = await fetchCourseBySlug(slug).catch(() => null);
  if (!course) return { title: "Course Not Found" };
  return {
    title: course.title,
    description: course.description ?? undefined,
  };
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = await fetchCourseBySlug(slug).catch(() => null);

  if (!course) notFound();

  return (
    <div className="min-h-screen bg-background pt-14">
      <CourseHero course={course} />
      <CourseDetailClient course={course} />
    </div>
  );
}
