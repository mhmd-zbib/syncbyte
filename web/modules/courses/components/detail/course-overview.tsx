import { BarChart2, Globe, Tag, Clock, BookOpen, CheckCircle2, AlertCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import type { Course } from "@/modules/courses/types";

const LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

const CATEGORY_LABELS: Record<string, string> = {
  "web-dev": "Web Development",
  "data-science": "Data Science",
  devops: "DevOps",
  mobile: "Mobile Development",
  security: "Security",
};

function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return `${h} hours`;
  return `${h}h ${m}m`;
}

// Generates what you'll learn bullets from description (placeholder until backend supports it)
function generateLearningOutcomes(course: Course): string[] {
  const level = LEVEL_LABELS[course.level] ?? course.level;
  const category = course.category ? (CATEGORY_LABELS[course.category] ?? course.category) : null;
  const outcomes = [
    `Build real-world ${category ?? "tech"} projects from scratch`,
    `Understand core ${level.toLowerCase()}-level concepts and best practices`,
    `Write clean, production-ready code`,
    `Apply what you learn with hands-on exercises`,
  ];
  if (course.durationMinutes && course.durationMinutes > 120) {
    outcomes.push(`Complete in-depth lessons with ${formatDuration(course.durationMinutes)} of content`);
  }
  if (course.lessonCount && course.lessonCount >= 5) {
    outcomes.push(`Access ${course.lessonCount} structured video lessons`);
  }
  return outcomes;
}

interface CourseOverviewProps {
  course: Course;
}

export function CourseOverview({ course }: CourseOverviewProps) {
  const instructorName = course.instructor.name ?? "Unknown";
  const initials = instructorName.slice(0, 2).toUpperCase();
  const outcomes = generateLearningOutcomes(course);

  const meta = [
    course.level && {
      icon: BarChart2,
      label: "Level",
      value: LEVEL_LABELS[course.level] ?? course.level,
    },
    course.category && {
      icon: Tag,
      label: "Category",
      value: CATEGORY_LABELS[course.category] ?? course.category,
    },
    course.language && {
      icon: Globe,
      label: "Language",
      value: course.language,
    },
    course.durationMinutes && {
      icon: Clock,
      label: "Duration",
      value: formatDuration(course.durationMinutes),
    },
    course.lessonCount != null && {
      icon: BookOpen,
      label: "Lessons",
      value: String(course.lessonCount),
    },
  ].filter(Boolean) as { icon: React.ElementType; label: string; value: string }[];

  return (
    <div className="space-y-8">
      {/* What you'll learn */}
      <Card className="rounded-2xl border-border/60">
        <CardContent className="p-6">
          <h3 className="text-base font-bold mb-4">What you&apos;ll learn</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {outcomes.map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-sm text-foreground/90 leading-snug">{item}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Requirements */}
      <div>
        <h3 className="text-base font-bold mb-3">Requirements</h3>
        <ul className="space-y-2">
          {[
            "Basic computer literacy and internet access",
            course.level === "BEGINNER"
              ? "No prior experience needed — beginners welcome"
              : course.level === "INTERMEDIATE"
              ? "Foundational knowledge of the subject area"
              : "Solid intermediate-level skills in the subject",
            "A device capable of running a modern web browser",
          ].map((req) => (
            <li key={req} className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground/60" />
              {req}
            </li>
          ))}
        </ul>
      </div>

      {/* Description */}
      {course.description && (
        <div>
          <h3 className="text-base font-bold mb-3">About this course</h3>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-sm">
            {course.description}
          </p>
        </div>
      )}

      {/* Course details grid */}
      {meta.length > 0 && (
        <div>
          <h3 className="text-base font-bold mb-3">Course details</h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {meta.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-semibold">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Instructor section */}
      <div>
        <h3 className="text-base font-bold mb-4">Your instructor</h3>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 shrink-0">
            <AvatarImage src={course.instructor.avatarUrl ?? undefined} alt={instructorName} />
            <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-blue-500 to-violet-600 text-white">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h4 className="font-semibold text-foreground">{instructorName}</h4>
            <p className="text-sm text-muted-foreground">
              {course.category
                ? `${CATEGORY_LABELS[course.category] ?? course.category} Instructor`
                : "Course Instructor"}
            </p>
            <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
              <span className="flex items-center gap-1">
                <BookOpen className="h-3 w-3" />
                Expert educator
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
