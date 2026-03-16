"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  AlertCircle,
  FileCheck,
  FilePen,
  Archive,
  Save,
  Eye,
  EyeOff,
  Layers,
  Globe,
  Clock,
  BarChart2,
  Tag,
  Check,
  Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { useMyCourses } from "@/modules/courses/hooks/use-my-courses";
import { useUpdateCourse } from "@/modules/courses/hooks/use-update-course";
import { useUpdateCourseStatus } from "@/modules/courses/hooks/use-update-course-status";
import { CourseUpdateRequestSchema } from "@/modules/courses/schemas";
import { LessonsManager } from "@/modules/lessons";
import type { CourseUpdateRequest } from "@/modules/courses/types";

const STATUS_ICON: Record<string, React.ElementType> = {
  PUBLISHED: FileCheck,
  DRAFT: FilePen,
  ARCHIVED: Archive,
};

const CATEGORIES = [
  { value: "web-dev", label: "Web Development" },
  { value: "data-science", label: "Data Science" },
  { value: "devops", label: "DevOps" },
  { value: "mobile", label: "Mobile Development" },
  { value: "security", label: "Security" },
];

const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Arabic", label: "Arabic" },
  { value: "French", label: "French" },
  { value: "Spanish", label: "Spanish" },
  { value: "German", label: "German" },
];

type SectionId = "landing" | "curriculum";

const SIDEBAR_SECTIONS: {
  id: SectionId;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    id: "landing",
    label: "Course Landing Page",
    icon: Layers,
    description: "Title, description, thumbnail",
  },
  {
    id: "curriculum",
    label: "Curriculum",
    icon: BookOpen,
    description: "Lessons and content",
  },
];

interface CourseManagePageProps {
  courseId: string;
}

export function CourseManagePage({ courseId }: CourseManagePageProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: courses = [], isLoading } = useMyCourses();
  const updateCourse = useUpdateCourse(courseId);
  const updateStatus = useUpdateCourseStatus(courseId);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("landing");

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  const course = courses.find((c) => c.id === courseId);
  const StatusIcon = course?.status ? (STATUS_ICON[course.status] ?? FilePen) : FilePen;

  const form = useForm<CourseUpdateRequest>({
    resolver: zodResolver(CourseUpdateRequestSchema),
    defaultValues: {
      title: "",
      description: "",
      level: "BEGINNER",
      category: "",
      language: "",
      thumbnailUrl: "",
      durationMinutes: undefined,
    },
  });

  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title ?? "",
        description: course.description ?? "",
        level: course.level ?? "BEGINNER",
        category: course.category ?? "",
        language: course.language ?? "",
        thumbnailUrl: course.thumbnailUrl ?? "",
        durationMinutes: course.durationMinutes ?? undefined,
      });
    }
  }, [course, form]);

  if (!isAuthenticated) return null;

  function onSave(values: CourseUpdateRequest) {
    updateCourse.mutate(values, {
      onSuccess: () => {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      },
    });
  }

  function handlePublishToggle() {
    if (!course) return;
    updateStatus.mutate({ status: course.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" });
  }

  const isPublished = course?.status === "PUBLISHED";
  const thumbnailValue = form.watch("thumbnailUrl");

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />

      {/* Sticky toolbar */}
      <div className="sticky top-14 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="px-6 py-3 flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href="/teach">
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              Courses
            </Link>
          </Button>

          <Separator orientation="vertical" className="h-4" />

          {isLoading ? (
            <div className="h-5 w-48 bg-muted animate-pulse rounded" />
          ) : course ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-sm font-semibold truncate">{course.title}</span>
              {course.status && (
                <Badge
                  variant={course.status === "PUBLISHED" ? "default" : "secondary"}
                  className="text-[10px] gap-1 shrink-0"
                >
                  <StatusIcon className="h-2.5 w-2.5" />
                  {course.status.charAt(0) + course.status.slice(1).toLowerCase()}
                </Badge>
              )}
            </div>
          ) : (
            <span className="text-sm text-muted-foreground">Course not found</span>
          )}

          <div className="flex items-center gap-2 ml-auto shrink-0">
            {saveSuccess && (
              <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                <Check className="h-3 w-3" />
                Saved
              </span>
            )}
            {activeSection === "landing" && (
              <Button
                size="sm"
                variant="outline"
                onClick={form.handleSubmit(onSave)}
                disabled={updateCourse.isPending}
              >
                {updateCourse.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                )}
                Save
              </Button>
            )}
            <Button
              size="sm"
              variant={isPublished ? "outline" : "default"}
              onClick={handlePublishToggle}
              disabled={updateStatus.isPending}
            >
              {updateStatus.isPending ? (
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              ) : isPublished ? (
                <EyeOff className="h-3.5 w-3.5 mr-1.5" />
              ) : (
                <Eye className="h-3.5 w-3.5 mr-1.5" />
              )}
              {isPublished ? "Unpublish" : "Publish"}
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : !course ? (
        <div className="flex items-center justify-center py-20 gap-2 text-muted-foreground">
          <AlertCircle className="h-4 w-4" />
          <span className="text-sm">Course not found</span>
        </div>
      ) : (
        <>
        {/* Mobile section picker */}
        <div className="lg:hidden border-b border-border">
          <div className="flex">
            {SIDEBAR_SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  "flex-1 py-3 text-xs font-medium transition-colors border-b-2",
                  activeSection === section.id
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {section.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex min-h-[calc(100vh-7rem)]">
          {/* Sidebar */}
          <aside className="w-64 border-r border-border sticky top-[7rem] h-[calc(100vh-7rem)] overflow-y-auto shrink-0 hidden lg:block">
            <nav className="p-3 space-y-0.5">
              {SIDEBAR_SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-lg transition-colors flex items-start gap-3",
                      isActive
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 mt-0.5 shrink-0",
                        isActive ? "text-primary" : ""
                      )}
                    />
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium leading-tight",
                          isActive ? "text-foreground" : ""
                        )}
                      >
                        {section.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {section.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">
            <div className="max-w-3xl px-6 lg:px-10 py-8 mx-0">
              {activeSection === "landing" && (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSave)} className="space-y-8">
                    {/* Section header */}
                    <div>
                      <h2 className="text-lg font-semibold">Course Landing Page</h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        This is your course&apos;s public-facing page. A good title and description
                        help students find and choose your course.
                      </p>
                    </div>

                    {/* Title */}
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Course Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. Complete React Developer Course"
                              className="h-11 text-base"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Use keywords students search for. Max 200 characters.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">Course Description</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe what students will learn, who this course is for, and what's included…"
                              rows={8}
                              className="resize-none leading-relaxed"
                              {...field}
                              value={field.value ?? ""}
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Be specific about outcomes and what students gain. Max 2000 characters.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Thumbnail */}
                    <FormField
                      control={form.control}
                      name="thumbnailUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium flex items-center gap-1.5">
                            <Link2 className="h-3.5 w-3.5" />
                            Thumbnail URL
                          </FormLabel>
                          <div className="flex gap-3 items-start">
                            <FormControl>
                              <Input
                                placeholder="https://example.com/thumbnail.jpg"
                                className="h-10 flex-1"
                                {...field}
                                value={field.value ?? ""}
                              />
                            </FormControl>
                            {thumbnailValue && (
                              <div className="w-[80px] h-[50px] rounded-md border border-border overflow-hidden shrink-0 bg-muted">
                                <img
                                  src={thumbnailValue}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => (e.currentTarget.style.display = "none")}
                                />
                              </div>
                            )}
                          </div>
                          <FormDescription className="text-xs">
                            Recommended: 1280×720px (16:9), JPG or PNG.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Separator />

                    {/* Course Details */}
                    <div>
                      <h3 className="text-sm font-semibold mb-5">Course Details</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <FormField
                          control={form.control}
                          name="level"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                                <BarChart2 className="h-3.5 w-3.5" />
                                Level
                              </FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select level" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="BEGINNER">Beginner</SelectItem>
                                  <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                                  <SelectItem value="ADVANCED">Advanced</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                                <Tag className="h-3.5 w-3.5" />
                                Category
                              </FormLabel>
                              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                                <FormControl>
                                  <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {CATEGORIES.map((cat) => (
                                    <SelectItem key={cat.value} value={cat.value}>
                                      {cat.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="language"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                                <Globe className="h-3.5 w-3.5" />
                                Language
                              </FormLabel>
                              <Select onValueChange={field.onChange} value={field.value ?? ""}>
                                <FormControl>
                                  <SelectTrigger className="h-10">
                                    <SelectValue placeholder="Select language" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {LANGUAGES.map((lang) => (
                                    <SelectItem key={lang.value} value={lang.value}>
                                      {lang.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="durationMinutes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs font-medium flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" />
                                Duration (minutes)
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  placeholder="e.g. 480"
                                  min={1}
                                  className="h-10"
                                  {...field}
                                  value={field.value ?? ""}
                                  onChange={(e) =>
                                    field.onChange(
                                      e.target.value ? parseInt(e.target.value, 10) : undefined
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Visibility card */}
                    <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-card">
                      <div>
                        <p className="text-sm font-semibold">
                          {isPublished ? "Course is live" : "Course is in draft"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {isPublished
                            ? "Visible to all students on the platform."
                            : "Not visible to students yet. Publish when ready."}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={isPublished ? "outline" : "default"}
                        onClick={handlePublishToggle}
                        disabled={updateStatus.isPending}
                        className="shrink-0 ml-4"
                      >
                        {updateStatus.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                        ) : isPublished ? (
                          <EyeOff className="h-3.5 w-3.5 mr-1.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 mr-1.5" />
                        )}
                        {isPublished ? "Unpublish" : "Publish course"}
                      </Button>
                    </div>

                    {/* Save */}
                    <div className="flex justify-end pb-10">
                      <Button type="submit" disabled={updateCourse.isPending} className="px-8">
                        {updateCourse.isPending ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4 mr-2" />
                        )}
                        Save changes
                      </Button>
                    </div>
                  </form>
                </Form>
              )}

              {activeSection === "curriculum" && (
                <div className="space-y-6 pb-10">
                  <div>
                    <h2 className="text-lg font-semibold">Curriculum</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      Add lessons to your course. You can upload a video for each lesson.
                    </p>
                  </div>
                  <LessonsManager courseId={courseId} />
                </div>
              )}
            </div>
          </main>
        </div>
        </>
      )}
    </div>
  );
}
