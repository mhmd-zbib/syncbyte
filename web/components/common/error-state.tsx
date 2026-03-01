import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  icon: Icon,
  title = "Something went wrong",
  description = "An unexpected error occurred. Please try again.",
  onRetry,
  retryLabel = "Try again",
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-28 gap-5 text-center">
      {Icon && (
        <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-destructive/10 border border-destructive/20">
          <Icon className="h-5 w-5 text-destructive" />
        </div>
      )}
      <div className="flex flex-col gap-1.5 max-w-xs">
        <p className="text-foreground text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{description}</p>
      </div>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="gap-1.5 border-border text-muted-foreground hover:text-foreground bg-transparent"
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

