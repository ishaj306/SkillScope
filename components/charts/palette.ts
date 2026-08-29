/**
 * Categorical chart palette. Values are valid CSS colors used
 * directly as SVG fill/stroke; they read acceptably in light and
 * dark themes. Ordered for maximum adjacent contrast.
 */
export const CHART_COLORS = [
  "hsl(233 46% 54%)", // indigo (primary accent)
  "hsl(200 45% 45%)", // steel blue
  "hsl(158 42% 42%)", // muted emerald
  "hsl(28 62% 52%)", // clay
  "hsl(262 38% 58%)", // muted violet
  "hsl(340 42% 55%)", // dusty rose
  "hsl(190 35% 42%)", // teal
  "hsl(45 55% 47%)", // ochre
];

export function chartColor(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length];
}

/** Theme-driven tokens usable inside SVG (CSS vars resolve at render). */
export const AXIS_COLOR = "hsl(var(--muted-foreground))";
export const GRID_COLOR = "hsl(var(--border))";
export const PRIMARY = "hsl(var(--primary))";
export const SUCCESS = "hsl(var(--success))";
export const MUTED = "hsl(var(--muted))";
