"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LessonItem } from "./lesson-item";
import { useLessons } from "../hooks/use-lessons";
import { useCreateLesson } from "../hooks/use-create-lesson";

interface LessonsManagerProps {
  courseId: string;
}

export function LessonsManager({ courseId }: LessonsManagerProps) {
  const { data: lessons = [], isLoading } = useLessons(courseId);
  const create = useCreateLesson(courseId);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adding) {
      inputRef.current?.focus();
    }
  }, [adding]);

  function handleAdd() {
    const t = title.trim();
    if (!t) {
      setAdding(false);
      return;
    }
    create.mutate(
      { courseId, title: t, description: "", position: lessons.length + 1 },
      {
        onSuccess: () => {
          setTitle("");
          setAdding(false);
        },
      }
    );
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleAdd();
    if (e.key === "Escape") {
      setTitle("");
      setAdding(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (lessons.length === 0 && !adding) {
    return (
      <div className="border border-dashed border-border rounded-xl py-16 text-center space-y-3">
        <BookOpen className="h-8 w-8 text-muted-foreground/40 mx-auto" />
        <div>
          <p className="text-sm font-medium">No lessons yet</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add your first lesson to get started
          </p>
        </div>
        <Button size="sm" onClick={() => setAdding(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add lesson
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {lessons.map((lesson, i) => (
        <LessonItem key={lesson.id} lesson={lesson} courseId={courseId} index={i} />
      ))}

      {adding ? (
        <div className="flex items-center gap-2 p-3 border border-primary/30 bg-primary/5 rounded-xl">
          <span className="text-xs text-muted-foreground w-5 text-center font-mono shrink-0">
            {lessons.length + 1}
          </span>
          <Input
            ref={inputRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="New lesson title"
            className="h-8 flex-1 border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={create.isPending || !title.trim()}
              className="h-7 px-3 text-xs"
            >
              {create.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Add"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setTitle("");
                setAdding(false);
              }}
              className="h-7 px-3 text-xs"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAdding(true)}
          className="w-full gap-1.5 border-dashed h-10 mt-1"
        >
          <Plus className="h-4 w-4" />
          Add lesson
        </Button>
      )}
    </div>
  );
}
