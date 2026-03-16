"use client";

import { Clock, Play, Loader2, Lock, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLessons } from "@/modules/lessons";

function formatSeconds(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatTotalDuration(lessons: { durationSeconds?: number | null }[]) {
  const total = lessons.reduce((sum, l) => sum + (l.durationSeconds ?? 0), 0);
  if (total === 0) return null;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h === 0) return `${m}m total`;
  return `${h}h ${m}m total`;
}

interface CourseCurriculumProps {
  courseId: string;
}

export function CourseCurriculum({ courseId }: CourseCurriculumProps) {
  const { data: lessons = [], isLoading } = useLessons(courseId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (lessons.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-border rounded-2xl">
        <p className="text-sm text-muted-foreground">No lessons published yet.</p>
      </div>
    );
  }

  const totalDuration = formatTotalDuration(lessons);
  const uploadedCount = lessons.filter((l) => l.videoStatus === "UPLOADED" || l.videoStatus === "READY").length;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center gap-4 text-sm text-muted-foreground pb-1">
        <span className="font-medium text-foreground">{lessons.length} lessons</span>
        {totalDuration && (
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {totalDuration}
          </span>
        )}
        {uploadedCount > 0 && (
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {uploadedCount} with video
          </span>
        )}
      </div>

      <Separator />

      {/* Lesson list */}
      <div className="space-y-0">
        {lessons.map((lesson, i) => {
          const hasVideo =
            lesson.videoStatus === "UPLOADED" || lesson.videoStatus === "READY";
          const isPreview = i === 0 && hasVideo;

          return (
            <div
              key={lesson.id}
              className="group flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-muted/50 transition-colors cursor-default"
            >
              {/* Play / lock icon */}
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted border border-border shrink-0 group-hover:border-primary/30 transition-colors">
                {hasVideo ? (
                  <Play className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                ) : (
                  <Lock className="h-3 w-3 text-muted-foreground/50" />
                )}
              </div>

              {/* Lesson info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium leading-snug line-clamp-1">
                    {i + 1}. {lesson.title}
                  </span>
                  {isPreview && (
                    <Badge
                      variant="outline"
                      className="text-[10px] text-primary border-primary/30 px-1.5 shrink-0"
                    >
                      Preview
                    </Badge>
                  )}
                </div>
                {lesson.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {lesson.description}
                  </p>
                )}
              </div>

              {/* Duration */}
              {lesson.durationSeconds != null && lesson.durationSeconds > 0 && (
                <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                  <Clock className="h-3 w-3" />
                  {formatSeconds(lesson.durationSeconds)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
