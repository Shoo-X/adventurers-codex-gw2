"use client";

import Link from "next/link";
import { RefreshCcw } from "lucide-react";
import { AccountSnapshot } from "@/components/dashboard/account-snapshot";
import { CharacterCards } from "@/components/dashboard/character-cards";
import { InventoryDecoder } from "@/components/dashboard/inventory-decoder";
import { PriorityList } from "@/components/dashboard/priority-list";
import { ProgressChecklist } from "@/components/dashboard/progress-checklist";
import { SessionPlanCard } from "@/components/dashboard/session-plan-card";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";
import { WorryLater } from "@/components/dashboard/worry-later";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { profileLabels, playtimeLabels } from "@/lib/returner/profiles";

export function DashboardClient() {
  const { state } = useDashboardState();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard"
        title="Your returner command table"
        description="A friendly snapshot of what you have, what it probably means, and what to do next."
        action={
          <div className="flex flex-wrap gap-2">
            <StatusBadge tone="gold">{profileLabels[state.profile]}</StatusBadge>
            <StatusBadge tone="blue">{playtimeLabels[state.playtime]}</StatusBadge>
          </div>
        }
      />

      <div className="flex flex-col gap-3 rounded-lg border border-parchment/10 bg-ink/45 p-4 text-sm text-parchment/68 sm:flex-row sm:items-center sm:justify-between">
        <p>Need a different tone for tonight? Update the profile and session length in setup.</p>
        <Link href="/setup" className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10">
          <RefreshCcw className="h-4 w-4" aria-hidden />
          Adjust setup
        </Link>
      </div>

      <AccountSnapshot account={state.account} mockMode={state.mockMode} />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <CharacterCards characters={state.characters} />
          <InventoryDecoder items={state.inventoryPreview} />
        </div>
        <div className="space-y-6">
          <PriorityList priorities={state.priorities} />
          <SessionPlanCard plan={state.sessionPlan} />
          <WorryLater items={state.dismissedConcerns} />
          <ProgressChecklist plan={state.sessionPlan} />
        </div>
      </div>
    </div>
  );
}
