import { z } from "zod";

export const VideoStatusSchema = z.enum(["PENDING", "UPLOADING", "UPLOADED", "PROCESSING", "READY", "FAILED"]);

export const LessonSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  title: z.string(),
  description: z.string().nullish(),
  position: z.number().int().nonnegative(),
  durationSeconds: z.number().int().nonnegative().nullish(),
  videoStatus: VideoStatusSchema,
});

export const LessonsResponseSchema = z.array(LessonSchema);

export const LessonCreateSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(1000).optional(),
  position: z.number().int().nonnegative().optional(),
});

export const LessonUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  position: z.number().int().nonnegative().optional(),
});

export const VideoStatusUpdateSchema = z.object({
  status: VideoStatusSchema,
});

// Legacy single-part presign
export const PresignRequestSchema = z.object({
  lessonId: z.string(),
  filename: z.string(),
  contentType: z.string(),
});

export const PresignResponseSchema = z.object({
  presignedUrl: z.string(),
  objectKey: z.string(),
  expiresInSeconds: z.number(),
});

// Multipart upload schemas
export const InitiateMultipartRequestSchema = z.object({
  lessonId: z.string(),
  filename: z.string(),
  contentType: z.string(),
  size: z.number().positive(),
  /** SHA-256 hex of the full file, computed client-side before upload starts. */
  checksum: z.string().optional(),
});

export const InitiateMultipartResponseSchema = z.object({
  uploadId: z.string(),
  objectKey: z.string(),
  partSize: z.number(),
  totalParts: z.number(),
});

export const PresignPartsRequestSchema = z.object({
  uploadId: z.string(),
  objectKey: z.string(),
  parts: z.array(z.number().int().positive()),
});

export const PresignPartsResponseSchema = z.object({
  parts: z.array(
    z.object({
      partNumber: z.number().int().positive(),
      url: z.string(),
    })
  ),
});

export const ChunkAckRequestSchema = z.object({
  uploadId: z.string(),
  partNumber: z.number().int().positive(),
  etag: z.string(),
});

export const ChunkAckResponseSchema = z.object({
  partNumber: z.number(),
  uploadedChunks: z.number(),
  totalChunks: z.number(),
  allUploaded: z.boolean(),
});

export const CompleteMultipartRequestSchema = z.object({
  uploadId: z.string(),
});

export const CompleteMultipartResponseSchema = z.object({
  objectKey: z.string(),
  url: z.string().nullish(),
});
