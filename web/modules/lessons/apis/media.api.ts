import { apiClient } from "@/lib/api-client";
import {
  PresignResponseSchema,
  InitiateMultipartResponseSchema,
  PresignPartsResponseSchema,
  ChunkAckResponseSchema,
  CompleteMultipartResponseSchema,
} from "../schemas";
import type {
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
} from "../types";

/** Legacy single-part presign — for small files only. */
export async function presignUpload(payload: PresignRequest): Promise<PresignResponse> {
  const { data } = await apiClient.post("/v1/media/presign", payload);
  return PresignResponseSchema.parse(data);
}

/** Step 1 — create the MinIO multipart session. */
export async function initiateMultipart(
  payload: InitiateMultipartRequest
): Promise<InitiateMultipartResponse> {
  const { data } = await apiClient.post("/v1/media/multipart/initiate", payload);
  return InitiateMultipartResponseSchema.parse(data);
}

/** Step 2 — get presigned PUT URLs for the requested part numbers. */
export async function presignParts(
  payload: PresignPartsRequest
): Promise<PresignPartsResponse> {
  const { data } = await apiClient.post("/v1/media/multipart/presign-parts", payload);
  return PresignPartsResponseSchema.parse(data);
}

/** Step 3 (per chunk) — notify backend that a chunk was uploaded successfully. */
export async function ackChunk(payload: ChunkAckRequest): Promise<ChunkAckResponse> {
  const { data } = await apiClient.post("/v1/media/multipart/chunk-ack", payload);
  return ChunkAckResponseSchema.parse(data);
}

/** Step 4 — tell MinIO to assemble all parts into the final object. */
export async function completeMultipart(
  payload: CompleteMultipartRequest
): Promise<CompleteMultipartResponse> {
  const { data } = await apiClient.post("/v1/media/multipart/complete", payload);
  return CompleteMultipartResponseSchema.parse(data);
}

/** Abort a multipart upload (on error or cancellation). */
export async function abortMultipart(uploadId: string): Promise<void> {
  await apiClient.delete(`/v1/media/multipart/${encodeURIComponent(uploadId)}`);
}

/** Get upload session status — returns which chunk numbers are already uploaded (for resume). */
export async function getUploadSession(uploadId: string): Promise<{
  uploadId: string;
  objectKey: string;
  filename: string;
  totalParts: number;
  partSize: number;
  status: string;
  uploadedParts: number[];
}> {
  const { data } = await apiClient.get(`/v1/media/multipart/${encodeURIComponent(uploadId)}`);
  return data;
}
