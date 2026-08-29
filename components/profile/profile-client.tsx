"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { SkillInput } from "./skill-input";
import { MatchReport } from "./match-report";
import { EmptyState } from "@/components/empty-state";
import { ROLES } from "@/lib/skills/roles";
import { LOCATIONS } from "@/lib/data/locations";
import type { MatchResult } from "@/lib/matching/match";

const STORAGE_KEY = "skillscope-profile-v1";

interface StoredProfile {
  roleSlug: string;
  skills: string[];
  location: string;
}

export function ProfileClient() {
  const searchParams = useSearchParams();
  const [roleSlug, setRoleSlug] = useState(ROLES[0].slug);
  const [skills, setSkills] = useState<string[]>([]);
  const [location, setLocation] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted profile (and honor ?role= override) on mount.
  // Reading localStorage must happen in an effect, not a lazy state
  // initializer, or the prerendered server markup (no localStorage)
  // would mismatch the hydrated client markup.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredProfile;
        if (parsed.roleSlug && ROLES.some((r) => r.slug === parsed.roleSlug)) {
          setRoleSlug(parsed.roleSlug);
        }
        if (Array.isArray(parsed.skills)) setSkills(parsed.skills);
        if (typeof parsed.location === "string") setLocation(parsed.location);
      }
    } catch {
      /* ignore malformed storage */
    }
    const queryRole = searchParams.get("role");
    if (queryRole && ROLES.some((r) => r.slug === queryRole)) setRoleSlug(queryRole);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Persist whenever inputs change (after hydration).
  useEffect(() => {
    if (!hydrated) return;
    const profile: StoredProfile = { roleSlug, skills, location };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [roleSlug, skills, location, hydrated]);

  const analyze = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleSlug, skills, location: location || undefined }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Something went wrong computing your match.");
      }
      setResult((await res.json()) as MatchResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [roleSlug, skills, location]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr] lg:items-start">
      {/* Form */}
      <Card className="lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle className="text-base">Your profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="role">Target role</Label>
            <Select id="role" value={roleSlug} onChange={(e) => setRoleSlug(e.target.value)}>
              {ROLES.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="location">Preferred location (optional)</Label>
            <Select id="location" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">Any location (all-India)</option>
              {LOCATIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Your current skills</Label>
            <SkillInput value={skills} onChange={setSkills} />
          </div>

          <Button onClick={analyze} disabled={loading || skills.length === 0} className="w-full">
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="size-4" /> Calculate my match
              </>
            )}
          </Button>
          {skills.length === 0 && (
            <p className="text-center text-xs text-muted-foreground">Add at least one skill to analyze.</p>
          )}
          {error && <p className="text-center text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {/* Report */}
      <div>
        {result ? (
          <MatchReport result={result} />
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Your skill gap report will appear here"
            description="Pick a target role, add your current skills, and calculate your transparent, demand-weighted market match."
            className="h-full"
          />
        )}
      </div>
    </div>
  );
}
