import { apiClient } from "@/lib/api-client";
import { LessonsResponseSchema, LessonSchema } from "../schemas";
import type { Lesson, LessonCreate, LessonUpdate } from "../types";

export async function fetchLessons(courseId: string): Promise<Lesson[]> {
  const { data } = await apiClient.get("/v1/lessons", { params: { courseId } });
  return LessonsResponseSchema.parse(data);
}

export async function createLesson(payload: LessonCreate): Promise<Lesson> {
  const { data } = await apiClient.post("/v1/lessons", payload);
  return LessonSchema.parse(data);
}

export async function updateLesson(id: string, payload: LessonUpdate): Promise<Lesson> {
  const { data } = await apiClient.patch(`/v1/lessons/${id}`, payload);
  return LessonSchema.parse(data);
}

export async function deleteLesson(id: string): Promise<void> {
  await apiClient.delete(`/v1/lessons/${id}`);
}

export async function updateVideoStatus(
  id: string,
  status: "UPLOADED" | "PENDING" | "PROCESSING" | "READY"
): Promise<Lesson> {
  const { data } = await apiClient.patch(`/v1/lessons/${id}/video-status`, { status });
  return LessonSchema.parse(data);
}
