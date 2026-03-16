import type { Metadata } from "next";
import { CreateCoursePage } from "@/modules/courses";

export const metadata: Metadata = {
  title: "Create Course",
  description: "Create a new course on SyncByte.",
};

export default function NewCoursePage() {
  return <CreateCoursePage />;
}
