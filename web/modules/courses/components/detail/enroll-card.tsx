"use client";

import Image from "next/image";
import { useState } from "react";
import {
  BookOpen,
  Clock,
  BarChart2,
  Globe,
  CheckCircle2,
  Infinity,
  Share2,
  Trophy,
  Smartphone,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Course } from "@/modules/courses/types";

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return `${h} hours`;
  return `${h}h ${m}m`;
}

interface EnrollCardProps {
  course: Course;
}

export function EnrollCard({ course }: EnrollCardProps) {
  const [copied, setCopied] = useState(false);

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const includes = [
    course.lessonCount != null && {
      icon: BookOpen,
      text: `${course.lessonCount} on-demand video lessons`,
    },
    course.durationMinutes != null && {
      icon: Clock,
      text: formatDuration(course.durationMinutes) + " of content",
    },
    { icon: BarChart2, text: `${LEVEL_LABELS[course.level] ?? course.level} level` },
    course.language && { icon: Globe, text: course.language },
    { icon: Smartphone, text: "Access on mobile & desktop" },
    { icon: Infinity, text: "Full lifetime access" },
    { icon: Trophy, text: "Certificate of completion" },
  ].filter(Boolean) as { icon: React.ElementType; text: string }[];

  return (
    <div className="sticky top-[80px]">
      <Card className="shadow-xl border-border/60 overflow-hidden rounded-2xl">
        {/* Thumbnail preview */}
        {course.thumbnailUrl && (
          <div className="relative aspect-video bg-muted overflow-hidden">
            <Image
              src={course.thumbnailUrl}
              alt={course.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 shadow-xl">
                <Play className="h-6 w-6 text-gray-900 ml-0.5" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2 right-2 text-center">
              <span className="text-xs text-white font-medium bg-black/50 px-2 py-0.5 rounded-full">
                Preview this course
              </span>
            </div>
          </div>
        )}

        <CardContent className="p-5 space-y-5">
          {/* Price */}
          <div className="text-center pt-1">
            <p className="text-3xl font-bold tracking-tight">Free</p>
            <p className="text-xs text-muted-foreground mt-0.5">No credit card required</p>
          </div>

          <Button size="lg" className="w-full rounded-xl font-bold text-base h-12">
            Enroll now — it&apos;s free
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            30-day satisfaction guarantee
          </p>

          <Separator />

          {/* Course includes */}
          <div>
            <p className="text-sm font-semibold mb-3">This course includes:</p>
            <ul className="space-y-2.5">
              {includes.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Icon className="h-4 w-4 shrink-0 text-foreground/60" />
                  <span>{text}</span>
                </li>
              ))}
              <li className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>Certificate of completion</span>
              </li>
            </ul>
          </div>

          <Separator />

          {/* Share */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs text-muted-foreground gap-2"
            onClick={handleShare}
          >
            <Share2 className="h-3.5 w-3.5" />
            {copied ? "Link copied!" : "Share this course"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
