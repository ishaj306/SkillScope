/** Site-wide constants used for metadata / SEO / nav. */
export const SITE = {
  name: "SkillScope",
  tagline: "Know what the market wants. Know what you're missing.",
  description:
    "Analyze internship and entry-level tech job data to discover the skills companies demand — then compare your profile against the market to find your skill gaps.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://skillscope.example.com",
  github: "https://github.com/your-username/skillscope",
} as const;

export const NAV_LINKS = [
  { href: "/market", label: "Market" },
  { href: "/roles", label: "Roles" },
  { href: "/skills", label: "Skills" },
  { href: "/ai-advantage", label: "AI Advantage" },
  { href: "/compare", label: "Compare" },
  { href: "/profile", label: "My Match" },
  { href: "/methodology", label: "Methodology" },
] as const;
