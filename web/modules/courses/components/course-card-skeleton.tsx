import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function CourseCardSkeleton() {
  return (
    <Card className="gap-0 rounded-2xl overflow-hidden p-0">
      {/* Level accent line */}
      <div className="h-[2px] w-full bg-muted" />

      {/* Thumbnail */}
      <Skeleton className="aspect-video w-full rounded-none" />

      {/* Body */}
      <CardContent className="flex flex-col flex-1 px-4 pt-4 pb-0 gap-3">
        {/* Level dot + label */}
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-1.5 w-1.5 rounded-full" />
          <Skeleton className="h-2.5 w-14 rounded" />
        </div>

        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-4/5 rounded" />
          <Skeleton className="h-3.5 w-3/5 rounded" />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <Skeleton className="h-3 w-full rounded" />
          <Skeleton className="h-3 w-4/5 rounded" />
        </div>

        {/* Instructor */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-5 rounded-full shrink-0" />
          <Skeleton className="h-2.5 w-24 rounded" />
        </div>
      </CardContent>

      {/* Footer */}
      <CardFooter className="px-4 pt-3 pb-4 flex flex-col gap-3 mt-auto">
        <Separator />
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <Skeleton className="h-2.5 w-6 rounded" />
            <Skeleton className="h-2.5 w-10 rounded" />
            <Skeleton className="h-2.5 w-8 rounded" />
          </div>
          <Skeleton className="h-2.5 w-12 rounded" />
        </div>
      </CardFooter>
    </Card>
  );
}
