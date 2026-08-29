import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="container flex min-h-[50vh] items-center justify-center py-16">
      <div className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">Loading analysis…</span>
      </div>
    </div>
  );
}
