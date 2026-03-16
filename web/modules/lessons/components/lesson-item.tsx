"use client";

import { useState } from "react";
import {
  Pencil,
  Trash2,
  Video,
  CheckCircle2,
  Clock,
  GripVertical,
  X,
  Check,
  Upload,
  Loader2,
  AlertCircle,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { VideoUploadZone } from "./video-upload-zone";
import { VideoPlayer } from "./video-player";
import { useUpdateLesson } from "../hooks/use-update-lesson";
import { useDeleteLesson } from "../hooks/use-delete-lesson";
import type { Lesson } from "../types";

const STATUS_META: Record<
  string,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
    className?: string;
    icon?: React.ElementType;
  }
> = {
  PENDING:    { label: "No video",    variant: "secondary",    icon: Upload },
  UPLOADING:  { label: "Uploading…",  variant: "secondary" },
  UPLOADED:   { label: "Uploaded",    variant: "outline",      className: "text-blue-600 border-blue-500/30 bg-blue-500/5", icon: CheckCircle2 },
  PROCESSING: { label: "Processing",  variant: "secondary" },
  READY:      { label: "Ready",       variant: "default",      className: "text-emerald-600 border-emerald-500/30 bg-emerald-500/5", icon: CheckCircle2 },
  FAILED:     { label: "Failed",      variant: "destructive" },
};

function formatSeconds(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface LessonItemProps {
  lesson: Lesson;
  courseId: string;
  index: number;
}

export function LessonItem({ lesson, courseId, index }: LessonItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(lesson.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = useUpdateLesson(courseId);
  const remove = useDeleteLesson(courseId);

  const statusMeta = STATUS_META[lesson.videoStatus] ?? STATUS_META.PENDING;
  const StatusIcon = statusMeta.icon;
  const isReady = lesson.videoStatus === "READY";
  const isProcessing = lesson.videoStatus === "PROCESSING";
  const isUploading = lesson.videoStatus === "UPLOADING";

  function handleSave() {
    if (title.trim() === lesson.title) {
      setEditing(false);
      return;
    }
    update.mutate(
      { id: lesson.id, payload: { title: title.trim() } },
      { onSuccess: () => setEditing(false) }
    );
  }

  return (
    <div
      className={cn(
        "border border-border rounded-xl overflow-hidden transition-all duration-200",
        expanded && "shadow-sm"
      )}
    >
      {/* Row */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card hover:bg-muted/30 transition-colors">
        <GripVertical className="h-4 w-4 text-muted-foreground/40 shrink-0 cursor-grab" />

        <span className="text-xs text-muted-foreground w-5 text-center shrink-0 font-mono">
          {index + 1}
        </span>

        {editing ? (
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-7 text-sm flex-1 border-primary"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") {
                setTitle(lesson.title);
                setEditing(false);
              }
            }}
            autoFocus
          />
        ) : (
          <span className="text-sm font-medium flex-1 truncate">{lesson.title}</span>
        )}

        {lesson.durationSeconds != null && lesson.durationSeconds > 0 && !editing && (
          <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
            <Clock className="h-3 w-3" />
            {formatSeconds(lesson.durationSeconds)}
          </span>
        )}

        {!editing && (
          <Badge
            variant={statusMeta.variant}
            className={cn("text-[10px] gap-1 shrink-0", statusMeta.className)}
          >
            {isProcessing && <Loader2 className="h-3 w-3 animate-spin" />}
            {StatusIcon && !isProcessing && <StatusIcon className="h-3 w-3" />}
            {statusMeta.label}
          </Badge>
        )}

        <div className="flex items-center gap-1 shrink-0">
          {editing ? (
            <>
              <Button
                size="icon"
                variant="default"
                className="h-7 w-7"
                onClick={handleSave}
                disabled={update.isPending}
              >
                <Check className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => {
                  setTitle(lesson.title);
                  setEditing(false);
                }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
                onClick={() => setEditing(true)}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>

              {/* Video / player toggle button */}
              <Button
                size="icon"
                variant="ghost"
                className={cn(
                  "h-7 w-7 transition-colors",
                  expanded
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-primary"
                )}
                onClick={() => setExpanded((v) => !v)}
                title={isReady ? "Watch" : "Upload video"}
              >
                {isReady ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Video className="h-3.5 w-3.5" />
                )}
              </Button>

              {confirmDelete ? (
                <>
                  <Button
                    size="icon"
                    variant="destructive"
                    className="h-7 w-7"
                    onClick={() => remove.mutate(lesson.id)}
                    disabled={remove.isPending}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => setConfirmDelete(false)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </>
              ) : (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Expanded panel */}
      {expanded && (
        <div className="border-t border-border bg-muted/20">
          {isReady ? (
            /* ── Video Player ── */
            <div className="p-4">
              <VideoPlayer lessonId={lesson.id} />
            </div>
          ) : isProcessing ? (
            /* ── Processing state ── */
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted border border-border">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">Transcoding video</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Generating 360p, 480p, 720p and 1080p streams — this may take a few minutes.
                </p>
              </div>
            </div>
          ) : lesson.videoStatus === "FAILED" ? (
            /* ── Failed state ── */
            <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 border border-destructive/20">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm font-medium">Processing failed</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Re-upload the video to try again.
                </p>
              </div>
              <div className="w-full px-4 pb-2">
                <VideoUploadZone
                  courseId={courseId}
                  lessonId={lesson.id}
                  currentStatus={lesson.videoStatus}
                  onUploaded={() => setExpanded(false)}
                />
              </div>
            </div>
          ) : (
            /* ── Upload zone ── */
            <div className="px-5 pb-5 pt-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Video Upload
                </p>
                {isUploading && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Uploading…
                  </span>
                )}
              </div>
              <VideoUploadZone
                courseId={courseId}
                lessonId={lesson.id}
                currentStatus={lesson.videoStatus}
                onUploaded={() => setExpanded(false)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
