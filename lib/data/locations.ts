/**
 * SkillScope — Location list for the Indian tech-internship market.
 * Used to segment demand geographically. Remote is treated as a
 * pseudo-location for work-mode analysis.
 */

export const LOCATIONS: string[] = [
  "Bengaluru",
  "Pune",
  "Hyderabad",
  "Mumbai",
  "Delhi NCR",
  "Chennai",
  "Remote",
];

/** Aliases -> canonical location, for cleaning raw location strings. */
const LOCATION_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
  blr: "Bengaluru",
  pune: "Pune",
  hyderabad: "Hyderabad",
  hyd: "Hyderabad",
  mumbai: "Mumbai",
  bombay: "Mumbai",
  "navi mumbai": "Mumbai",
  delhi: "Delhi NCR",
  "new delhi": "Delhi NCR",
  "delhi ncr": "Delhi NCR",
  gurgaon: "Delhi NCR",
  gurugram: "Delhi NCR",
  noida: "Delhi NCR",
  chennai: "Chennai",
  madras: "Chennai",
  remote: "Remote",
  "work from home": "Remote",
  wfh: "Remote",
};

export function normalizeLocation(raw: string): string | undefined {
  if (!raw) return undefined;
  return LOCATION_ALIASES[raw.trim().toLowerCase()];
}
