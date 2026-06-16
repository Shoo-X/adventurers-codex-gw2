import type { GeneratedSessionPlan, ReturnerAvailableTime, ReturnerReport, SessionPlanTask } from "@/types/returner";
import type { PlaytimeOption } from "@/types";

function normalizeAvailableMinutes(availableMinutes: ReturnerAvailableTime): PlaytimeOption {
  if (availableMinutes === "weekend") {
    return "weekend";
  }

  return String(availableMinutes) as PlaytimeOption;
}

function getTotalMinutes(playtime: PlaytimeOption) {
  return playtime === "weekend" ? 240 : Number(playtime);
}

function buildTask(id: string, timeBlock: string, taskTitle: string, reason: string, warning?: string): SessionPlanTask {
  return {
    id,
    timeBlock,
    taskTitle,
    reason,
    confidence: warning ? "Medium" : "High",
    warning
  };
}

function getPrimaryPriority(report: ReturnerReport) {
  return report.topPriorities[0]?.title ?? "Choose one calm, visible account goal";
}

export function generateSessionPlan(report: ReturnerReport, availableMinutes: ReturnerAvailableTime): GeneratedSessionPlan {
  const playtime = normalizeAvailableMinutes(availableMinutes);
  const minutes = getTotalMinutes(playtime);
  const hasHighOverwhelm = report.overwhelmScore >= 70;
  const primaryPriority = getPrimaryPriority(report);
  const anchorCharacter = report.characterRecommendations[0]?.characterName;

  if (playtime === "weekend") {
    return {
      availableMinutes: playtime,
      title: "Weekend Returner Rebuild",
      summary: "A roomy plan that rebuilds context first, then adds one meaningful progression loop.",
      tasks: [
        buildTask(
          "weekend-anchor",
          "30 minutes",
          "Pick one anchor character",
          anchorCharacter
            ? `${anchorCharacter} is the best starting point from the current account snapshot.`
            : "One anchor character keeps the rest of the account from shouting at you."
        ),
        buildTask(
          "weekend-inventory-pass",
          "45 minutes",
          "Deposit, sort, and defer uncertain inventory",
          "Clear obvious material storage first and leave risky or unclear items untouched.",
          "Do not delete rare, account-bound, exotic, ascended, legendary, or unclear items."
        ),
        buildTask(
          "weekend-main-loop",
          "90 minutes",
          primaryPriority,
          "A weekend session can support one larger goal, but it should still be one goal."
        ),
        buildTask(
          "weekend-closeout",
          "30 minutes",
          "Write next week's first step",
          "A short note prevents the next login from becoming another reorientation session."
        )
      ]
    };
  }

  if (minutes <= 30) {
    return {
      availableMinutes: playtime,
      title: "30-Minute Returner Reset",
      summary: "A tiny plan that favors confidence and a clean exit.",
      tasks: [
        buildTask(
          "thirty-anchor",
          "5 minutes",
          "Log into the safest anchor character",
          anchorCharacter ? `${anchorCharacter} looks like the best character to relearn on.` : "Start with one character only."
        ),
        buildTask(
          "thirty-inventory",
          "10 minutes",
          "Deposit materials and stop",
          "This reduces visual noise without making risky item decisions.",
          "Skip anything you do not immediately understand."
        ),
        buildTask(
          "thirty-loop",
          "10 minutes",
          "Complete one low-pressure activity",
          "A small completed loop is more useful tonight than opening five systems."
        ),
        buildTask("thirty-note", "5 minutes", "Leave one next-session note", "Tomorrow-you gets a clear handoff.")
      ]
    };
  }

  const warmup = minutes >= 90 ? 15 : 10;
  const cleanup = minutes >= 120 ? 20 : 10;
  const main = minutes - warmup - cleanup;

  return {
    availableMinutes: playtime,
    title: `${minutes}-Minute Returner Plan`,
    summary: hasHighOverwhelm
      ? "This plan deliberately narrows the account to one character, one inventory pass, and one goal."
      : "This plan gives you one clear goal with enough cleanup time to end calmly.",
    tasks: [
      buildTask(
        "session-warmup",
        `${warmup} minutes`,
        "Warm up and choose today's lane",
        anchorCharacter
          ? `Start on ${anchorCharacter} and skim the top priorities before touching anything else.`
          : "Start by choosing one character and one goal."
      ),
      buildTask(
        "session-main",
        `${main} minutes`,
        primaryPriority,
        "This is the highest-value next action from the current returner report."
      ),
      buildTask(
        "session-cleanup",
        `${cleanup} minutes`,
        "Deposit, salvage obvious items, and stop cleanly",
        "The best returner session ends with less clutter than it started with.",
        "Review uncertain items later instead of deleting them tonight."
      )
    ]
  };
}
