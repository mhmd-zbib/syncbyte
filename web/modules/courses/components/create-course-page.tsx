"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/auth.store";
import { CreateCourseForm } from "./create-course-form";

export function CreateCoursePage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background pt-14">
      <Separator />

      {/* Header */}
      <div className="border-b border-border">
        <div className="mx-auto max-w-3xl px-6 py-5 flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="-ml-2">
            <Link href="/teach">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Courses
            </Link>
          </Button>
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-semibold">Create a new course</h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-xl font-bold tracking-tight">Course basics</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Fill in the basic details. You can always update everything later.
          </p>
        </div>
        <CreateCourseForm />
      </div>
    </div>
  );
}
