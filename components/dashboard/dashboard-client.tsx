"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BookOpenText,
  Clipboard,
  Compass,
  FileText,
  KeyRound,
  Loader2,
  Map,
  NotebookPen,
  PackageSearch,
  RefreshCcw,
  Sparkles,
  Users
} from "lucide-react";
import { AccountSnapshot } from "@/components/dashboard/account-snapshot";
import { CharacterCards } from "@/components/dashboard/character-cards";
import { InventoryDecoder } from "@/components/dashboard/inventory-decoder";
import { MissingPermissions } from "@/components/dashboard/missing-permissions";
import { PriorityList } from "@/components/dashboard/priority-list";
import { SessionPlanCard } from "@/components/dashboard/session-plan-card";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";
import { WorryLater } from "@/components/dashboard/worry-later";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { profileLabels, playtimeLabels } from "@/lib/returner/profiles";
import { emptyDashboardNotes, getDashboardNotes, saveDashboardNotes } from "@/lib/storage/local";
import type { CharacterRecommendation, DashboardNotes, ReturnerPriorityAnalysis } from "@/types";

type DashboardTab = "start" | "characters" | "inventory" | "progression" | "session" | "notes";

const tabs: Array<{ id: DashboardTab; label: string; icon: typeof Compass }> = [
  { id: "start", label: "Start Here", icon: Sparkles },
  { id: "characters", label: "Characters", icon: Users },
  { id: "inventory", label: "Inventory Decoder", icon: PackageSearch },
  { id: "progression", label: "Progression", icon: Map },
  { id: "session", label: "Session Plan", icon: BookOpenText },
  { id: "notes", label: "Notes", icon: NotebookPen }
];

function RecommendationCard({
  title,
  recommendation,
  fallback
}: {
  title: string;
  recommendation?: CharacterRecommendation;
  fallback: string;
}) {
  return (
    <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-umber">{title}</p>
      <h3 className="mt-2 font-semibold text-parchment">{recommendation?.characterName ?? "Not enough character data yet"}</h3>
      <p className="mt-2 text-sm leading-6 text-parchment/60">{recommendation?.suggestedNextAction ?? fallback}</p>
    </div>
  );
}

function SimpleInsightCard({ priority }: { priority: ReturnerPriorityAnalysis }) {
  return (
    <article className="rounded-md border border-parchment/10 bg-ink/34 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="font-semibold text-parchment">{priority.title}</h3>
          <p className="mt-2 text-sm leading-6 text-parchment/60">{priority.reason}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <StatusBadge tone="blue">{priority.category}</StatusBadge>
          <StatusBadge tone={priority.confidence === "High" ? "green" : "gold"}>{priority.confidence}</StatusBadge>
        </div>
      </div>
    </article>
  );
}

function NotesField({
  label,
  value,
  placeholder,
  onChange
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-parchment">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={6}
        placeholder={placeholder}
        className="mt-3 w-full rounded-md border border-parchment/12 bg-ink/60 px-4 py-3 text-sm leading-6 text-parchment outline-none transition placeholder:text-parchment/34 focus:border-umber/70 focus:ring-2 focus:ring-umber/20"
      />
    </label>
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-md border border-parchment/10 bg-ink/34 p-4 text-sm leading-6 text-parchment/62">
      <p className="font-semibold text-parchment">{title}</p>
      <p className="mt-1">{detail}</p>
    </div>
  );
}

export function DashboardClient() {
  const { state, loading, error, clearStoredApiKey, refreshDashboardData, updateReturnerChoices } = useDashboardState();
  const report = state.returnerReport;
  const snapshot = state.accountSnapshot;
  const [activeTab, setActiveTab] = useState<DashboardTab>("start");
  const [copyStatus, setCopyStatus] = useState("");
  const [notes, setNotes] = useState<DashboardNotes>(emptyDashboardNotes);
  const missingWarnings = snapshot?.missingPermissionWarnings ?? [];
  const topPriorities = report?.topPriorities.slice(0, 5) ?? state.priorities;
  const characterRecommendations = report?.characterRecommendations ?? [];
  const likelyMain = characterRecommendations.find((recommendation) => recommendation.tags.includes("likely main candidate"));
  const relearnCharacter =
    characterRecommendations.find((recommendation) => recommendation.tags.includes("good character to relearn on")) ?? likelyMain;
  const clutteredCharacters = characterRecommendations.filter((recommendation) => recommendation.tags.includes("inventory-cluttered character"));
  const bestFirstAction = report?.topPriorities[0];
  const progressionInsights = report?.progressionInsights ?? [];
  const mediumTermGoals = [
    "Choose one anchor character and play one familiar loop.",
    "Run one conservative inventory pass without deleting uncertain items.",
    "Pick one progression lane: story, mastery, gear, map completion, or casual exploration."
  ];

  useEffect(() => {
    setNotes(getDashboardNotes());
  }, []);

  function updateNotes(patch: Partial<DashboardNotes>) {
    setNotes((currentNotes) => {
      const nextNotes = {
        ...currentNotes,
        ...patch
      };

      saveDashboardNotes(nextNotes);
      return nextNotes;
    });
  }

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

    try {
      await navigator.clipboard.writeText(reportText);
      setCopyStatus("Report copied.");
    } catch {
      setCopyStatus("Copy failed. Your browser may require a secure clipboard context.");
    }
  }

  function renderActiveTab() {
    if (activeTab === "characters") {
      return (
        <div className="space-y-6">
          <SectionCard className="p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
                <Users className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-parchment">Character recommendations</h2>
                <p className="mt-1 text-sm text-parchment/60">Pick one character to relearn on before opening every old tab.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 lg:grid-cols-3">
              <RecommendationCard
                title="Likely main"
                recommendation={likelyMain}
                fallback="Use the character with the most familiar profession or highest level."
              />
              <RecommendationCard
                title="Best to relearn on"
                recommendation={relearnCharacter}
                fallback="Choose a low-pressure character and run one familiar open-world loop."
              />
              <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-umber">Heavy clutter</p>
                {clutteredCharacters.length > 0 ? (
                  <div className="mt-3 grid gap-2">
                    {clutteredCharacters.map((character) => (
                      <StatusBadge key={character.characterName} tone="gold">
                        {character.characterName}
                      </StatusBadge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm leading-6 text-parchment/60">No character is currently flagged as severely cluttered.</p>
                )}
              </div>
            </div>
          </SectionCard>
          <CharacterCards characters={state.characters} recommendations={characterRecommendations} />
        </div>
      );
    }

    if (activeTab === "inventory") {
      return (
        <div className="space-y-6">
          <InventoryDecoder decoder={state.inventoryDecoder} items={state.inventoryPreview} insights={report?.inventoryInsights} />
          <MissingPermissions warnings={missingWarnings} />
        </div>
      );
    }

    if (activeTab === "progression") {
      return (
        <div className="space-y-6">
          <SectionCard className="p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
                <Map className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-parchment">Progression summary</h2>
                <p className="mt-1 text-sm text-parchment/60">Use progression as a map, not a backlog.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <p className="text-2xl font-semibold text-parchment">{snapshot?.access.length ?? 0}</p>
                <p className="mt-1 text-sm text-parchment/55">Expansion access flags</p>
              </div>
              <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <p className="text-2xl font-semibold text-parchment">{snapshot?.achievementSummary.completed ?? 0}</p>
                <p className="mt-1 text-sm text-parchment/55">Completed tracked achievements</p>
              </div>
              <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <p className="text-2xl font-semibold text-parchment">{snapshot?.achievementSummary.inProgress ?? 0}</p>
                <p className="mt-1 text-sm text-parchment/55">In-progress tracked achievements</p>
              </div>
              <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <p className="text-2xl font-semibold text-parchment">{snapshot?.materialSummary.stackCount ?? 0}</p>
                <p className="mt-1 text-sm text-parchment/55">Visible material stacks</p>
              </div>
            </div>
          </SectionCard>

          <SectionCard className="p-5">
            <h2 className="text-xl font-semibold text-parchment">Achievement and progression insights</h2>
            <div className="mt-5 grid gap-3">
              {progressionInsights.length > 0 ? (
                progressionInsights.map((priority) => <SimpleInsightCard key={priority.id} priority={priority} />)
              ) : (
                <EmptyState
                  title="Progression data is limited"
                  detail="This can happen without progression permission. The dashboard will still recommend a character-first return plan."
                />
              )}
            </div>
          </SectionCard>

          <SectionCard className="p-5">
            <h2 className="text-xl font-semibold text-parchment">Medium-term goals</h2>
            <div className="mt-5 grid gap-3">
              {mediumTermGoals.map((goal) => (
                <div key={goal} className="rounded-md border border-parchment/10 bg-ink/34 p-4 text-sm leading-6 text-parchment/66">
                  {goal}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="p-5">
            <h2 className="text-xl font-semibold text-parchment">What changed since you last played?</h2>
            <p className="mt-3 text-sm leading-6 text-parchment/62">
              Placeholder for now: Guild Wars 2 has added many account-wide systems, expansion masteries, elite specializations,
              strikes, wizard vault rewards, mounts, fishing, skiffs, relics, and quality-of-life changes over the years. Future
              versions should tailor this to your last active era.
            </p>
          </SectionCard>

          <MissingPermissions warnings={missingWarnings} />
        </div>
      );
    }

    if (activeTab === "session") {
      return (
        <SessionPlanCard
          plan={state.sessionPlan}
          reportPlan={report?.suggestedFirstSessionPlan}
          playtime={state.playtime}
          onPlaytimeChange={(playtime) => updateReturnerChoices(state.profile, playtime)}
          onRegenerate={() => refreshDashboardData()}
          endNotes={notes.sessionReflection}
          onEndNotesChange={(sessionReflection) => updateNotes({ sessionReflection })}
        />
      );
    }

    if (activeTab === "notes") {
      return (
        <SectionCard className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-umber/15 text-umber">
              <NotebookPen className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Local notes</h2>
              <p className="mt-1 text-sm text-parchment/60">Saved in this browser only. Keep tiny reminders for tomorrow-you.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            <NotesField
              label="Things I forgot"
              value={notes.thingsIForgot}
              placeholder="Example: Where do I change traits? Which portal goes to Lion's Arch?"
              onChange={(thingsIForgot) => updateNotes({ thingsIForgot })}
            />
            <NotesField
              label="Things to look up"
              value={notes.thingsToLookUp}
              placeholder="Example: Relics, Wizard's Vault, current Guardian open-world builds."
              onChange={(thingsToLookUp) => updateNotes({ thingsToLookUp })}
            />
            <NotesField
              label="Goals for next session"
              value={notes.goalsForNextSession}
              placeholder="Example: Finish one story step, clean one bag, try one world boss."
              onChange={(goalsForNextSession) => updateNotes({ goalsForNextSession })}
            />
          </div>
        </SectionCard>
      );
    }

    return (
      <div className="space-y-6">
        <AccountSnapshot account={state.account} mockMode={state.mockMode} snapshot={snapshot} />
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <SectionCard className="p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-umber/15 text-umber">
                <Compass className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-parchment">Best first action</h2>
                <p className="mt-1 text-sm text-parchment/60">Start here before touching the whole account.</p>
              </div>
            </div>
            <div className="mt-5 rounded-md border border-parchment/10 bg-ink/34 p-4">
              <h3 className="font-semibold text-parchment">{bestFirstAction?.title ?? "Choose one anchor character"}</h3>
              <p className="mt-2 text-sm leading-6 text-parchment/62">
                {bestFirstAction?.reason ?? "One familiar character keeps the first session calm and prevents account-wide overwhelm."}
              </p>
            </div>
            <p className="mt-4 rounded-md border border-umber/24 bg-umber/10 p-3 text-sm leading-6 text-parchment/70">
              This plan is based on available API data and conservative assumptions.
            </p>
          </SectionCard>

          <SessionPlanCard plan={state.sessionPlan} reportPlan={report?.suggestedFirstSessionPlan} />
        </div>
        <PriorityList priorities={topPriorities} />
        <WorryLater items={report?.doNotWorryAboutYet ?? state.dismissedConcerns} />
        {missingWarnings.length > 0 && <MissingPermissions warnings={missingWarnings} />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard"
        title="Know what you have. Know what it means. Know what to do next."
        description={report?.friendlySummary ?? "A calm returner dashboard for account context, characters, inventory, and tonight's next step."}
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
          <div className="flex items-start gap-3">
            {loading ? <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-umber" aria-hidden /> : <FileText className="mt-0.5 h-4 w-4 shrink-0 text-umber" aria-hidden />}
            <p>{loading ? "Refreshing account context..." : "Use the tabs in order when you feel lost, or jump straight to the thing that is bothering you."}</p>
          </div>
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
        {error && (
          <div className="mt-3 rounded-md border border-ember/24 bg-ember/10 p-3 text-sm leading-6 text-parchment/72">
            <p className="font-semibold text-ember">Account data could not be refreshed.</p>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => refreshDashboardData({ forceMock: true })}
              className="mt-3 rounded-md border border-parchment/18 px-3 py-2 font-semibold text-parchment transition hover:border-umber/50 hover:bg-umber/10"
            >
              Switch to Demo Mode
            </button>
          </div>
        )}
        {copyStatus && <p className="mt-3 text-parchment/60">{copyStatus}</p>}
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-md border border-parchment/10 bg-midnight/76 p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap rounded px-3 py-2 text-sm text-parchment/68 transition",
                active && "bg-umber/18 text-parchment",
                !active && "hover:bg-parchment/8 hover:text-parchment"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {tab.label}
            </button>
          );
        })}
      </div>

      {renderActiveTab()}
    </div>
  );
}
