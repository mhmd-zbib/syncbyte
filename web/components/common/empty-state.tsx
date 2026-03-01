import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-28 gap-5 text-center">
      <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-muted border border-border">
        <Icon className="h-6 w-6 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1.5 max-w-xs">
        <p className="text-foreground text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">{description}</p>
      </div>
      {action && (
        <Button
          variant="link"
          onClick={action.onClick}
          className="text-xs h-auto p-0 underline-offset-4"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}

