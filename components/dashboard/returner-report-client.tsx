"use client";

import Link from "next/link";
import { ArrowRight, BookOpenText, CircleAlert, Sparkles } from "lucide-react";
import { PriorityList } from "@/components/dashboard/priority-list";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";
import { WorryLater } from "@/components/dashboard/worry-later";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { profileLabels } from "@/lib/returner/profiles";

export function ReturnerReportClient() {
  const { state } = useDashboardState();
  const level80Count = state.characters.filter((character) => character.level === 80).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Returner report"
        title="A plain-language read on your account"
        description="This mock analysis focuses on orientation, confidence, and the first few decisions worth making."
        action={<StatusBadge tone={state.mockMode ? "blue" : "green"}>{state.mockMode ? "Mock analysis" : "API analysis"}</StatusBadge>}
      />

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionCard className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-umber/15 text-umber">
              <BookOpenText className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Summary</h2>
              <p className="mt-3 leading-7 text-parchment/66">
                Your account looks like a returning veteran account with enough unlocks to feel sprawling, but not
                enough evidence that you need to optimize immediately. The best first move is choosing one anchor
                character, running a short familiar loop, and letting the rest of the backlog stay quiet.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <p className="text-sm text-parchment/55">Profile</p>
              <p className="mt-1 font-semibold text-parchment">{profileLabels[state.profile]}</p>
            </div>
            <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <p className="text-sm text-parchment/55">Level 80 characters</p>
              <p className="mt-1 font-semibold text-parchment">{level80Count}</p>
            </div>
            <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <p className="text-sm text-parchment/55">Current recommendation</p>
              <p className="mt-1 font-semibold text-parchment">Start small, then widen</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Inventory interpretation</h2>
              <p className="mt-3 leading-7 text-parchment/66">
                Your preview contains several old-returner classics: ascended crafting materials, ectoplasm, and
                unidentified gear. The safe MVP advice is to deposit materials, keep uncertain stacks, and only process
                obvious containers after you have a simple plan.
              </p>
            </div>
          </div>
          <div className="mt-6 rounded-md border border-ember/24 bg-ember/10 p-4">
            <div className="flex gap-3 text-parchment/70">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden />
              <p className="text-sm leading-6">
                MVP limitation: this report uses mock heuristics. Future versions should classify more inventory,
                currencies, achievements, builds, masteries, and story state from API data.
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <PriorityList priorities={state.priorities} />
      <WorryLater items={state.dismissedConcerns} />

      <div className="flex justify-end">
        <Link href="/planner" className="inline-flex items-center gap-2 rounded-md bg-umber px-5 py-3 font-semibold text-ink transition hover:bg-parchment">
          Plan tonight
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
