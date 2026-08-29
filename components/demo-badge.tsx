import { FlaskConical, Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";
import { METADATA } from "@/lib/data/dataset";

/**
 * Honest provenance label. Reads dataset metadata: shows a synthetic
 * "demo" warning for the sample set, or a "live data" tag with the
 * source once real data is imported.
 */
export function DemoBadge({ className }: { className?: string }) {
  if (METADATA.isDemo) {
    return (
      <Badge variant="warning" className={cn("gap-1.5", className)}>
        <FlaskConical className="size-3" />
        Demo dataset — synthetic data
      </Badge>
    );
  }
  return (
    <Badge variant="success" className={cn("gap-1.5", className)}>
      <Radio className="size-3" />
      Live data · {METADATA.source}
    </Badge>
  );
}
