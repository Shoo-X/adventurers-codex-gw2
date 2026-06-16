import type { DashboardState } from "@/types";

const API_KEY_STORAGE_KEY = "adventurers-codex-gw2-api-key";
const DASHBOARD_STORAGE_KEY = "adventurers-codex-gw2-dashboard";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function saveApiKeyLocally(apiKey: string) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
}

export function getApiKeyLocally() {
  if (!canUseStorage()) {
    return "";
  }

  return window.localStorage.getItem(API_KEY_STORAGE_KEY) ?? "";
}

export function clearApiKey() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(API_KEY_STORAGE_KEY);
}

export function saveDashboardState(state: DashboardState) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(state));
}

export function getDashboardState(): DashboardState | null {
  if (!canUseStorage()) {
    return null;
  }

  const rawState = window.localStorage.getItem(DASHBOARD_STORAGE_KEY);

  if (!rawState) {
    return null;
  }

  try {
    return JSON.parse(rawState) as DashboardState;
  } catch {
    window.localStorage.removeItem(DASHBOARD_STORAGE_KEY);
    return null;
  }
}
