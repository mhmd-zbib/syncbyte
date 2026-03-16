import type { Metadata } from "next";
import { CourseManagePage } from "@/modules/teach";

export const metadata: Metadata = {
  title: "Manage Course",
  description: "Manage your course content and lessons.",
};

interface Props {
  params: Promise<{ courseId: string }>;
}

export default async function CourseManageRoute({ params }: Props) {
  const { courseId } = await params;
  return <CourseManagePage courseId={courseId} />;
}
