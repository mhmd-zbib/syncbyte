export { LessonsManager } from "./components/lessons-manager";
export { LessonItem } from "./components/lesson-item";
export { VideoUploadZone } from "./components/video-upload-zone";

export { fetchLessons, createLesson, updateLesson, deleteLesson, updateVideoStatus } from "./apis/lessons.api";
export {
  presignUpload,
  initiateMultipart,
  presignParts,
  ackChunk,
  completeMultipart,
  abortMultipart,
} from "./apis/media.api";

export { useLessons, LESSONS_QUERY_KEY } from "./hooks/use-lessons";
export { useCreateLesson } from "./hooks/use-create-lesson";
export { useUpdateLesson } from "./hooks/use-update-lesson";
export { useDeleteLesson } from "./hooks/use-delete-lesson";
export { useVideoUpload } from "./hooks/use-video-upload";

export type {
  Lesson,
  LessonCreate,
  LessonUpdate,
  VideoStatus,
  PresignRequest,
  PresignResponse,
  InitiateMultipartRequest,
  InitiateMultipartResponse,
  PresignPartsRequest,
  PresignPartsResponse,
  ChunkAckRequest,
  ChunkAckResponse,
  CompleteMultipartRequest,
  CompleteMultipartResponse,
} from "./types";

export { LessonSchema, LessonCreateSchema, LessonUpdateSchema, VideoStatusSchema } from "./schemas";
