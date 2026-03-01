import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export function CourseCardSkeleton() {
  return (
    <Card className="flex flex-col bg-zinc-900/60 border-zinc-800 rounded-2xl overflow-hidden gap-0 py-0">
      {/* Thumbnail */}
      <Skeleton className="aspect-video w-full rounded-none bg-zinc-800" />

      {/* Header */}
      <CardHeader className="px-5 pt-4 pb-0 gap-2">
        <Skeleton className="h-4 w-3/4 bg-zinc-800" />
        <Skeleton className="h-4 w-1/2 bg-zinc-800" />
      </CardHeader>

      {/* Content */}
      <CardContent className="px-5 pt-3 pb-0 flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3 w-full bg-zinc-800" />
          <Skeleton className="h-3 w-4/5 bg-zinc-800" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full bg-zinc-800 shrink-0" />
          <Skeleton className="h-3 w-24 bg-zinc-800" />
        </div>
      </CardContent>

      {/* Footer */}
      <CardFooter className="px-5 pt-3 pb-5 flex flex-col gap-3 mt-auto">
        <Separator className="bg-zinc-800" />
        <div className="flex items-center justify-between w-full">
          <Skeleton className="h-3 w-16 bg-zinc-800" />
          <Skeleton className="h-3 w-14 bg-zinc-800" />
          <Skeleton className="h-3 w-12 bg-zinc-800" />
        </div>
        <div className="flex items-center justify-between w-full">
          <Skeleton className="h-5 w-20 rounded-full bg-zinc-800" />
          <Skeleton className="h-8 w-16 rounded-full bg-zinc-800" />
        </div>
      </CardFooter>
    </Card>
  );
}
