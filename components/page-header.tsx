import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface PageHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("border-b bg-card/30", className)}>
      <div className="container flex flex-col gap-4 py-10 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          {eyebrow && (
            <p className="text-sm font-medium uppercase tracking-wide text-primary">{eyebrow}</p>
          )}
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          {description && (
            <p className="max-w-2xl text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
