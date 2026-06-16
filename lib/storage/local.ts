import type { DashboardNotes, DashboardState } from "@/types";

const API_KEY_STORAGE_KEY = "adventurers-codex-gw2-api-key";
const DASHBOARD_STORAGE_KEY = "adventurers-codex-gw2-dashboard";
const COMPLETED_SESSION_TASKS_KEY = "adventurers-codex-gw2-completed-session-tasks";
const DASHBOARD_NOTES_STORAGE_KEY = "adventurers-codex-gw2-dashboard-notes";

export const emptyDashboardNotes: DashboardNotes = {
  sessionReflection: "",
  thingsIForgot: "",
  thingsToLookUp: "",
  goalsForNextSession: ""
};

function canUseStorage() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function saveApiKeyLocally(apiKey: string) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
  } catch {
    // Browser storage can be disabled or quota-limited; failing closed keeps the key out of storage.
  }
}

export function getApiKeyLocally() {
  if (!canUseStorage()) {
    return "";
  }

  try {
    return window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function clearApiKey() {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

export function saveDashboardState(state: DashboardState) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Dashboard state can be rebuilt from mock data or a saved key.
  }
}

export function getDashboardState(): DashboardState | null {
  if (!canUseStorage()) {
    return null;
  }

  let rawState: string | null;

  try {
    rawState = window.localStorage.getItem(DASHBOARD_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!rawState) {
    return null;
  }

  try {
    return JSON.parse(rawState) as DashboardState;
  } catch {
    try {
      window.localStorage.removeItem(DASHBOARD_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failure.
    }
    return null;
  }
}

export function saveCompletedSessionTaskIds(taskIds: string[]) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(COMPLETED_SESSION_TASKS_KEY, JSON.stringify(Array.from(new Set(taskIds))));
  } catch {
    // Checklist state is nice-to-have; interaction still works for the current session.
  }
}

export function getCompletedSessionTaskIds(): string[] {
  if (!canUseStorage()) {
    return [];
  }

  let rawTaskIds: string | null;

  try {
    rawTaskIds = window.localStorage.getItem(COMPLETED_SESSION_TASKS_KEY);
  } catch {
    return [];
  }

  if (!rawTaskIds) {
    return [];
  }

  try {
    const parsedTaskIds = JSON.parse(rawTaskIds);
    return Array.isArray(parsedTaskIds) ? parsedTaskIds.filter((taskId): taskId is string => typeof taskId === "string") : [];
  } catch {
    try {
      window.localStorage.removeItem(COMPLETED_SESSION_TASKS_KEY);
    } catch {
      // Ignore storage cleanup failure.
    }
    return [];
  }
}

export function saveDashboardNotes(notes: DashboardNotes) {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.setItem(DASHBOARD_NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Notes are local-only MVP state; failing closed keeps the dashboard usable.
  }
}

export function getDashboardNotes(): DashboardNotes {
  if (!canUseStorage()) {
    return emptyDashboardNotes;
  }

  let rawNotes: string | null;

  try {
    rawNotes = window.localStorage.getItem(DASHBOARD_NOTES_STORAGE_KEY);
  } catch {
    return emptyDashboardNotes;
  }

  if (!rawNotes) {
    return emptyDashboardNotes;
  }

  try {
    const parsedNotes = JSON.parse(rawNotes) as Partial<DashboardNotes>;
    return {
      ...emptyDashboardNotes,
      ...parsedNotes
    };
  } catch {
    try {
      window.localStorage.removeItem(DASHBOARD_NOTES_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup failure.
    }
    return emptyDashboardNotes;
  }
}
