import type { ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

interface ChartCardProps {
  title: string;
  /** The real question this chart answers (design principle). */
  question?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Consistent frame for every visualization. Each chart states the
 * question it answers, per the "no chart without a question" rule.
 */
export function ChartCard({
  title,
  question,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: ChartCardProps) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div className="space-y-1">
          <CardTitle className="text-base">{title}</CardTitle>
          {question && (
            <CardDescription className="flex items-center gap-1.5">
              <HelpCircle className="size-3.5 shrink-0" />
              {question}
            </CardDescription>
          )}
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {actions}
      </CardHeader>
      <CardContent className={cn("flex-1", bodyClassName)}>{children}</CardContent>
    </Card>
  );
}
