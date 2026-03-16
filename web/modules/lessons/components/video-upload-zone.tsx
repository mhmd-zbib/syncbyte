"use client";

import { useRef, useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useVideoUpload } from "../hooks/use-video-upload";

interface VideoUploadZoneProps {
  courseId: string;
  lessonId: string;
  currentStatus: string;
  onUploaded?: () => void;
}

export function VideoUploadZone({
  courseId,
  lessonId,
  currentStatus,
  onUploaded,
}: VideoUploadZoneProps) {
  const { uploading, progress, error, upload, cancel } = useVideoUpload(courseId);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file.type.startsWith("video/")) return;
    await upload(lessonId, file);
    onUploaded?.();
  }

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer",
          dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
          uploading && "pointer-events-none opacity-60"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
        onClick={() => !uploading && fileRef.current?.click()}
      >
        <UploadCloud className="h-6 w-6 mx-auto mb-1 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">
          {uploading
            ? "Uploading…"
            : currentStatus === "UPLOADED" || currentStatus === "READY"
            ? "Replace video"
            : "Drop video or click to upload"}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            // Reset so the same file can be re-selected after an error
            e.target.value = "";
          }}
        />
      </div>

      {uploading && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Progress value={progress} className="h-1.5 flex-1" />
            <span className="text-[11px] text-muted-foreground w-8 text-right shrink-0">
              {progress}%
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="h-5 w-5 shrink-0"
              onClick={cancel}
              title="Cancel upload"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Uploading in 10 MB chunks — do not close this page
          </p>
        </div>
      )}

      {error && <p className="text-[11px] text-destructive">{error}</p>}
    </div>
  );
}
