"use client";

import { useState, useCallback, useRef } from "react";
import axios, { AxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import {
  initiateMultipart,
  presignParts,
  ackChunk,
  completeMultipart,
  abortMultipart,
  getUploadSession,
} from "../apis/media.api";
import { LESSONS_QUERY_KEY } from "./use-lessons";

const CHUNK_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_CONCURRENT = 3;
const MAX_RETRIES = 3;

// Persist upload session ID across page reloads (for resume)
const sessionKey = (lessonId: string) => `sb_upload_${lessonId}`;

interface UploadState {
  uploading: boolean;
  /** 0–100 overall progress */
  progress: number;
  error: string | null;
}

/** Compute SHA-256 of the full file and return as hex string. */
async function computeChecksum(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Sleep for `ms` milliseconds. */
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function useVideoUpload(courseId: string) {
  const queryClient = useQueryClient();
  const abortedRef = useRef(false);

  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });

  const upload = useCallback(
    async (lessonId: string, file: File) => {
      abortedRef.current = false;
      setState({ uploading: true, progress: 0, error: null });

      let uploadId: string | null = null;
      let alreadyUploadedParts: Set<number> = new Set();

      try {
        // ── 1. Compute checksum ────────────────────────────────────────
        // Small files (< 200 MB) get full SHA-256; larger files skip to keep UI responsive
        let checksum: string | undefined;
        if (file.size < 200 * 1024 * 1024) {
          checksum = await computeChecksum(file);
        }

        // ── 2. Resume check ───────────────────────────────────────────
        const savedUploadId = localStorage.getItem(sessionKey(lessonId));
        let objectKey!: string;
        let partSize!: number;
        let totalParts!: number;

        if (savedUploadId) {
          try {
            const session = await getUploadSession(savedUploadId);
            const expectedParts = Math.ceil(file.size / CHUNK_SIZE);
            if (session.totalParts === expectedParts && session.status !== "COMPLETED") {
              uploadId = session.uploadId;
              objectKey = session.objectKey;
              partSize = session.partSize;
              totalParts = session.totalParts;
              alreadyUploadedParts = new Set(session.uploadedParts);
            } else {
              localStorage.removeItem(sessionKey(lessonId));
            }
          } catch {
            localStorage.removeItem(sessionKey(lessonId));
          }
        }

        // ── 3. Initiate (if no resumable session) ─────────────────────
        if (!uploadId) {
          const session = await initiateMultipart({
            lessonId,
            filename: file.name,
            contentType: file.type || "video/mp4",
            size: file.size,
            checksum,
          });
          uploadId = session.uploadId;
          objectKey = session.objectKey;
          partSize = session.partSize;
          totalParts = session.totalParts;
          localStorage.setItem(sessionKey(lessonId), uploadId);
        }

        const uid = uploadId!;
        const pendingPartNumbers = Array.from(
          { length: totalParts },
          (_, i) => i + 1
        ).filter((n) => !alreadyUploadedParts.has(n));

        // Initialise progress counters (already-done chunks count as complete)
        const partProgress = new Array<number>(totalParts).fill(0);
        for (const n of alreadyUploadedParts) {
          const start = (n - 1) * partSize;
          partProgress[n - 1] = Math.min(partSize, file.size - start);
        }

        // ── 4. Presign only pending parts ──────────────────────────────
        let presignedParts: { partNumber: number; url: string }[] = [];
        if (pendingPartNumbers.length > 0) {
          const { parts } = await presignParts({
            uploadId: uid,
            objectKey,
            parts: pendingPartNumbers,
          });
          presignedParts = parts;
        }

        // ── 5. Upload with parallel sliding window + retry backoff ─────
        const uploadPart = async (partNumber: number, url: string): Promise<void> => {
          for (let attempt = 1; attempt <= MAX_RETRIES + 1; attempt++) {
            if (abortedRef.current) return;

            try {
              const start = (partNumber - 1) * partSize;
              const end = Math.min(start + partSize, file.size);
              const blob = file.slice(start, end);

              const response = await axios.put(url, blob, {
                headers: { "Content-Type": file.type || "video/mp4" },
                onUploadProgress: (evt) => {
                  partProgress[partNumber - 1] = evt.loaded;
                  const totalLoaded = partProgress.reduce((a, b) => a + b, 0);
                  setState((prev) => ({
                    ...prev,
                    progress: Math.min(99, Math.round((totalLoaded / file.size) * 99)),
                  }));
                },
              });

              const etag =
                (response.headers["etag"] as string | undefined) ??
                (response.headers["ETag"] as string | undefined) ??
                "";

              await ackChunk({ uploadId: uid, partNumber, etag });
              return; // success
            } catch (err) {
              const isLast = attempt === MAX_RETRIES + 1;
              if (isLast) throw err;
              // Exponential backoff: 1s, 2s, 4s
              const backoff = Math.pow(2, attempt - 1) * 1000;
              console.warn(
                `Chunk ${partNumber} attempt ${attempt} failed, retrying in ${backoff}ms…`,
                err instanceof AxiosError ? err.message : err
              );
              await sleep(backoff);
            }
          }
        };

        for (let i = 0; i < presignedParts.length; i += MAX_CONCURRENT) {
          if (abortedRef.current) break;
          const batch = presignedParts.slice(i, i + MAX_CONCURRENT);
          await Promise.all(batch.map((p) => uploadPart(p.partNumber, p.url)));
        }

        if (abortedRef.current) return;

        // ── 6. Complete ────────────────────────────────────────────────
        await completeMultipart({ uploadId: uid });
        localStorage.removeItem(sessionKey(lessonId));

        queryClient.invalidateQueries({ queryKey: [LESSONS_QUERY_KEY, courseId] });
        setState({ uploading: false, progress: 100, error: null });
      } catch (err) {
        if (uploadId && !abortedRef.current) {
          abortedRef.current = true;
          abortMultipart(uploadId).catch(() => undefined);
          localStorage.removeItem(sessionKey(lessonId));
        }
        const message = err instanceof Error ? err.message : "Upload failed";
        setState({ uploading: false, progress: 0, error: message });
      }
    },
    [courseId, queryClient]
  );

  const cancel = useCallback(() => {
    abortedRef.current = true;
    setState({ uploading: false, progress: 0, error: null });
  }, []);

  return { ...state, upload, cancel };
}
