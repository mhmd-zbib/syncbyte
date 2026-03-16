import type { z } from "zod";
import type {
  LessonSchema,
  LessonCreateSchema,
  LessonUpdateSchema,
  VideoStatusSchema,
  PresignRequestSchema,
  PresignResponseSchema,
  InitiateMultipartRequestSchema,
  InitiateMultipartResponseSchema,
  PresignPartsRequestSchema,
  PresignPartsResponseSchema,
  ChunkAckRequestSchema,
  ChunkAckResponseSchema,
  CompleteMultipartRequestSchema,
  CompleteMultipartResponseSchema,
} from "../schemas";

export type Lesson = z.infer<typeof LessonSchema>;
export type LessonCreate = z.infer<typeof LessonCreateSchema>;
export type LessonUpdate = z.infer<typeof LessonUpdateSchema>;
export type VideoStatus = z.infer<typeof VideoStatusSchema>;
export type PresignRequest = z.infer<typeof PresignRequestSchema>;
export type PresignResponse = z.infer<typeof PresignResponseSchema>;

export type InitiateMultipartRequest = z.infer<typeof InitiateMultipartRequestSchema>;
export type InitiateMultipartResponse = z.infer<typeof InitiateMultipartResponseSchema>;
export type PresignPartsRequest = z.infer<typeof PresignPartsRequestSchema>;
export type PresignPartsResponse = z.infer<typeof PresignPartsResponseSchema>;
export type ChunkAckRequest = z.infer<typeof ChunkAckRequestSchema>;
export type ChunkAckResponse = z.infer<typeof ChunkAckResponseSchema>;
export type CompleteMultipartRequest = z.infer<typeof CompleteMultipartRequestSchema>;
export type CompleteMultipartResponse = z.infer<typeof CompleteMultipartResponseSchema>;
