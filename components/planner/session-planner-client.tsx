"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { playtimeOptions, profileLabels, returnerProfiles } from "@/lib/returner/profiles";
import type { PlaytimeOption, ReturnerProfile } from "@/types";

export function SessionPlannerClient() {
  const { state, updateReturnerChoices } = useDashboardState();
  const [profile, setProfile] = useState<ReturnerProfile>(state.profile);
  const [playtime, setPlaytime] = useState<PlaytimeOption>(state.playtime);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const plan = state.sessionPlan;

  function applyPlan() {
    updateReturnerChoices(profile, playtime);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Session planner"
        title="Build a calm plan for the time you actually have"
        description="Choose a returner mood and a time box. The MVP creates a practical route with a tidy ending."
        action={<StatusBadge tone="gold">{profileLabels[state.profile]}</StatusBadge>}
      />

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <SectionCard className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
              <CalendarClock className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Session inputs</h2>
              <p className="mt-1 text-sm text-parchment/60">Change the vibe, then apply it to regenerate the plan.</p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div className="grid gap-2">
              {returnerProfiles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProfile(item.id)}
                  className={`rounded-md border p-3 text-left text-sm transition ${
                    profile === item.id
                      ? "border-umber/70 bg-umber/12 text-parchment"
                      : "border-parchment/10 bg-ink/34 text-parchment/64 hover:border-parchment/24"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {playtimeOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPlaytime(item.id)}
                  className={`rounded-full border px-3 py-2 text-sm transition ${
                    playtime === item.id
                      ? "border-umber/70 bg-umber/16 text-parchment"
                      : "border-parchment/12 text-parchment/68 hover:border-parchment/28"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={applyPlan}
              className="w-full rounded-md bg-umber px-5 py-3 font-semibold text-ink transition hover:bg-parchment"
            >
              Apply to planner
            </button>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div>
            <h2 className="text-2xl font-semibold text-parchment">{plan.title}</h2>
            <p className="mt-2 leading-7 text-parchment/64">{plan.summary}</p>
          </div>

          <div className="mt-6 grid gap-3">
            {plan.steps.map((step, index) => (
              <article key={step.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <div className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-umber/14 text-sm font-semibold text-umber">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="font-semibold text-parchment">{step.title}</h3>
                      <StatusBadge tone="blue">{step.minutes} minutes</StatusBadge>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-parchment/60">{step.detail}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard className="p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
            <CheckCircle2 className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-parchment">Tonight&apos;s checklist</h2>
            <p className="mt-1 text-sm text-parchment/60">This is intentionally small. Finishing cleanly counts.</p>
          </div>
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {plan.checklist.map((item) => (
            <label key={item.id} className="flex items-center gap-3 rounded-md border border-parchment/10 bg-ink/34 p-3 text-sm text-parchment/72">
              <input
                type="checkbox"
                checked={Boolean(checked[item.id])}
                onChange={() => setChecked((current) => ({ ...current, [item.id]: !current[item.id] }))}
                className="h-4 w-4 accent-umber"
              />
              <span className={checked[item.id] ? "text-parchment/42 line-through" : ""}>{item.label}</span>
            </label>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
