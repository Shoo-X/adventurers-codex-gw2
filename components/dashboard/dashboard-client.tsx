"use client";

import Link from "next/link";
import { Clipboard, KeyRound, Loader2, RefreshCcw } from "lucide-react";
import { AccountSnapshot } from "@/components/dashboard/account-snapshot";
import { CharacterCards } from "@/components/dashboard/character-cards";
import { InventoryDecoder } from "@/components/dashboard/inventory-decoder";
import { MissingPermissions } from "@/components/dashboard/missing-permissions";
import { PriorityList } from "@/components/dashboard/priority-list";
import { SessionPlanCard } from "@/components/dashboard/session-plan-card";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";
import { WorryLater } from "@/components/dashboard/worry-later";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { profileLabels, playtimeLabels } from "@/lib/returner/profiles";

export function DashboardClient() {
  const { state, loading, error, clearStoredApiKey, refreshDashboardData, updateReturnerChoices } = useDashboardState();
  const report = state.returnerReport;
  const snapshot = state.accountSnapshot;

  async function copyReport() {
    if (!report) {
      return;
    }

    const reportText = [
      "Adventurer's Codex Returner Report",
      "",
      report.friendlySummary,
      "",
      `Account health: ${report.accountHealthScore}/100`,
      `Overwhelm: ${report.overwhelmScore}/100`,
      "",
      "Top priorities:",
      ...report.topPriorities.slice(0, 5).map((priority, index) => `${index + 1}. ${priority.title} - ${priority.reason}`),
      "",
      "Tonight's plan:",
      ...report.suggestedFirstSessionPlan.tasks.map((task) => `- ${task.timeBlock}: ${task.taskTitle} (${task.reason})`)
    ].join("\n");

    await navigator.clipboard.writeText(reportText);
  }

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
            <StatusBadge tone={state.mockMode ? "blue" : "green"}>{state.mockMode ? "Demo mode" : "Real account data"}</StatusBadge>
          </div>
        }
      />

      <div className="rounded-lg border border-parchment/10 bg-ink/45 p-4 text-sm text-parchment/68">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p>{report?.friendlySummary ?? "Need a different tone for tonight? Update the profile and session length in setup."}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => refreshDashboardData()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCcw className="h-4 w-4" aria-hidden />}
              Refresh Data
            </button>
            <button
              type="button"
              onClick={clearStoredApiKey}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-ember/30 px-3 py-2 font-semibold text-ember transition hover:bg-ember/10 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden />
              Clear API Key
            </button>
            <button
              type="button"
              onClick={copyReport}
              disabled={!report}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10 disabled:opacity-60"
            >
              <Clipboard className="h-4 w-4" aria-hidden />
              Copy Report
            </button>
            <Link href="/setup" className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10">
              Adjust setup
            </Link>
          </div>
        </div>
        {error && <p className="mt-3 text-ember">{error}</p>}
      </div>

      <AccountSnapshot account={state.account} mockMode={state.mockMode} snapshot={snapshot} />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <CharacterCards characters={state.characters} recommendations={report?.characterRecommendations} />
          <InventoryDecoder items={state.inventoryPreview} insights={report?.inventoryInsights} />
        </div>
        <div className="space-y-6">
          <PriorityList priorities={report?.topPriorities.slice(0, 5) ?? state.priorities} />
          <SessionPlanCard
            plan={state.sessionPlan}
            reportPlan={report?.suggestedFirstSessionPlan}
            playtime={state.playtime}
            onPlaytimeChange={(playtime) => updateReturnerChoices(state.profile, playtime)}
          />
          <WorryLater items={report?.doNotWorryAboutYet ?? state.dismissedConcerns} />
          <MissingPermissions warnings={snapshot?.missingPermissionWarnings ?? []} />
        </div>
      </div>
    </div>
  );
}
