"use client";

import { useEffect, useState } from "react";
import { Clock3, RefreshCcw } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { playtimeOptions } from "@/lib/returner/profiles";
import { getCompletedSessionTaskIds, saveCompletedSessionTaskIds } from "@/lib/storage/local";
import type { GeneratedSessionPlan, PlaytimeOption, SessionPlan } from "@/types";

type SessionPlanCardProps = {
  plan?: SessionPlan;
  reportPlan?: GeneratedSessionPlan;
  playtime?: PlaytimeOption;
  onPlaytimeChange?: (playtime: PlaytimeOption) => void;
  onRegenerate?: () => void;
  endNotes?: string;
  onEndNotesChange?: (notes: string) => void;
};

export function SessionPlanCard({ plan, reportPlan, playtime, onPlaytimeChange, onRegenerate, endNotes, onEndNotesChange }: SessionPlanCardProps) {
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);

  useEffect(() => {
    setCompletedTaskIds(getCompletedSessionTaskIds());
  }, []);

  function toggleTask(taskId: string) {
    setCompletedTaskIds((currentTaskIds) => {
      const nextTaskIds = currentTaskIds.includes(taskId)
        ? currentTaskIds.filter((currentTaskId) => currentTaskId !== taskId)
        : [...currentTaskIds, taskId];

      saveCompletedSessionTaskIds(nextTaskIds);
      return nextTaskIds;
    });
  }

  const title = reportPlan?.title ?? plan?.title ?? "Tonight's play plan";
  const summary = reportPlan?.summary ?? plan?.summary ?? "A focused session that rebuilds confidence.";
  const legacySteps = plan?.steps ?? [];

  return (
    <SectionCard className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
            <Clock3 className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-parchment">Tonight&apos;s play plan</h2>
            <p className="mt-1 text-sm text-parchment/60">{summary}</p>
          </div>
        </div>
        {playtime && onPlaytimeChange && (
          <div className="grid gap-2">
            <div className="flex flex-wrap gap-2">
              {playtimeOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onPlaytimeChange(option.id)}
                  className={`rounded-full border px-3 py-2 text-sm transition ${
                    playtime === option.id
                      ? "border-umber/70 bg-umber/16 text-parchment"
                      : "border-parchment/12 text-parchment/68 hover:border-parchment/28"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 text-sm font-semibold text-parchment transition hover:bg-umber/10"
              >
                <RefreshCcw className="h-4 w-4" aria-hidden />
                Regenerate plan
              </button>
            )}
          </div>
        )}
      </div>

      <h3 className="mt-5 font-semibold text-parchment">{title}</h3>
      <div className="mt-5 grid gap-3">
        {reportPlan
          ? reportPlan.tasks.map((task) => (
              <label key={task.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={completedTaskIds.includes(task.id)}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 h-4 w-4 accent-umber"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <h4 className="font-semibold text-parchment">{task.taskTitle}</h4>
                      <div className="flex flex-wrap gap-2">
                        <StatusBadge tone="blue">{task.timeBlock}</StatusBadge>
                        <StatusBadge tone={task.confidence === "High" ? "green" : "gold"}>{task.confidence}</StatusBadge>
                      </div>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-parchment/58">{task.reason}</p>
                    {task.warning && <p className="mt-2 text-xs text-umber">{task.warning}</p>}
                  </div>
                </div>
              </label>
            ))
          : legacySteps.map((step) => (
              <div key={step.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-parchment">{step.title}</h4>
                    <p className="mt-1 text-sm leading-6 text-parchment/58">{step.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-parchment/8 px-3 py-1 text-sm text-parchment/70">{step.minutes}m</span>
                </div>
              </div>
            ))}
      </div>

      {onEndNotesChange && (
        <label className="mt-5 block">
          <span className="text-sm font-semibold text-parchment">End-of-session notes</span>
          <span className="mt-1 block text-sm text-parchment/55">
            What did you finish? What confused you? What do you want to do next time?
          </span>
          <textarea
            value={endNotes ?? ""}
            onChange={(event) => onEndNotesChange(event.target.value)}
            rows={5}
            className="mt-3 w-full rounded-md border border-parchment/12 bg-ink/60 px-4 py-3 text-sm leading-6 text-parchment outline-none transition placeholder:text-parchment/34 focus:border-umber/70 focus:ring-2 focus:ring-umber/20"
            placeholder="Example: Finished a short map loop. Still confused by old currencies. Next time: pick one mastery track."
          />
        </label>
      )}
    </SectionCard>
  );
}
