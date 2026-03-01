"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Clock, Star, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Course } from "../types";

const CATEGORY_LABELS: Record<string, string> = {
  "web-dev": "Web Dev",
  "data-science": "Data Science",
  devops: "DevOps",
  mobile: "Mobile",
  security: "Security",
};

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function formatEnrolled(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

function formatLevel(level: string): string {
  return level.charAt(0) + level.slice(1).toLowerCase();
}

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const [imgError, setImgError] = useState(false);
  const instructorName = course.instructor.name ?? "Unknown";
  const initials = instructorName.slice(0, 2).toUpperCase();
  const hasRating = course.averageRating != null && course.averageRating > 0;

  return (
    <Card className="group flex flex-col bg-zinc-900/60 border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-colors duration-200 gap-0 py-0">
      {/* Thumbnail */}
      <div className="relative aspect-video bg-zinc-800 overflow-hidden shrink-0">
        {course.thumbnailUrl && !imgError ? (
          <Image
            src={course.thumbnailUrl}
            alt={course.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-zinc-800 flex items-center justify-center">
            <BookOpen className="h-10 w-10 text-zinc-700" />
          </div>
        )}

        {hasRating && (
          <div className="absolute top-3 right-3 flex items-center gap-1 bg-zinc-950/70 backdrop-blur-sm rounded-full px-2 py-0.5">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-zinc-50">
              {course.averageRating!.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {/* Header */}
      <CardHeader className="px-5 pt-4 pb-0">
        <CardTitle className="text-zinc-50 text-base leading-snug line-clamp-2">
          {course.title}
        </CardTitle>
      </CardHeader>

      {/* Content */}
      <CardContent className="px-5 pt-3 pb-0 flex-1 flex flex-col gap-3">
        {course.description && (
          <CardDescription className="text-zinc-500 text-sm line-clamp-2 leading-relaxed">
            {course.description}
          </CardDescription>
        )}

        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage
              src={course.instructor.avatarUrl ?? undefined}
              alt={instructorName}
            />
            <AvatarFallback className="bg-zinc-700 text-zinc-300 text-[10px] font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-zinc-400">{instructorName}</span>
        </div>
      </CardContent>

      {/* Footer */}
      <CardFooter className="px-5 pt-3 pb-5 flex flex-col gap-3 mt-auto">
        <Separator className="bg-zinc-800" />

        <div className="flex items-center justify-between w-full text-xs text-zinc-500">
          {course.lessonCount != null && (
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{course.lessonCount} lessons</span>
            </div>
          )}
          {course.durationMinutes != null && (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>{formatDuration(course.durationMinutes)}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>{formatEnrolled(course.enrolledCount)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1.5">
            <Badge
              variant="outline"
              className="border-zinc-700 text-zinc-400 text-xs"
            >
              {formatLevel(course.level)}
            </Badge>
            {course.category && (
              <Badge
                variant="outline"
                className="border-zinc-700 text-zinc-400 text-xs"
              >
                {CATEGORY_LABELS[course.category] ?? course.category}
              </Badge>
            )}
          </div>
          <Button
            asChild
            size="sm"
            className="rounded-full px-4 h-8 text-xs bg-white text-zinc-950 hover:bg-zinc-200 font-semibold"
          >
            <Link href={`/courses/${course.slug}`}>Enroll</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
