import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { DemoBadge } from "@/components/demo-badge";
import { ProfileClient } from "@/components/profile/profile-client";

export const metadata: Metadata = {
  title: "My Skill Match",
  description:
    "Enter your skills and target role to get a transparent, demand-weighted market match score and a prioritized learning path.",
};

export default function ProfilePage() {
  return (
    <>
      <PageHeader
        eyebrow="Skill match"
        title="Where do you stand?"
        description="Add your skills and pick a target role. Your match score is a documented, demand-weighted calculation — no black box, no LLM."
        actions={<DemoBadge />}
      />
      <div className="container py-8">
        <Suspense fallback={<div className="text-sm text-muted-foreground">Loading…</div>}>
          <ProfileClient />
        </Suspense>
      </div>
    </>
  );
}
