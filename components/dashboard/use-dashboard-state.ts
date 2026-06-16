"use client";

import { useEffect, useState } from "react";
import { createDashboardState } from "@/lib/returner/analysis";
import { buildDashboardData } from "@/lib/returner/dashboardData";
import { clearApiKey, getApiKeyLocally, getDashboardState, saveDashboardState } from "@/lib/storage/local";
import type { DashboardState, PlaytimeOption, ReturnerProfile } from "@/types";

export function useDashboardState() {
  const [state, setState] = useState<DashboardState>(() => createDashboardState());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedState = getDashboardState();

    if (storedState) {
      setState(storedState);
      if (!storedState.accountSnapshot || !storedState.returnerReport || !storedState.inventoryDecoder) {
        const apiKey = getApiKeyLocally();
        buildDashboardData({
          apiKey,
          profile: storedState.profile,
          playtime: storedState.playtime,
          forceMock: storedState.mockMode || !apiKey
        })
          .then((upgradedState) => {
            saveDashboardState(upgradedState);
            setState(upgradedState);
          })
          .catch(() => {
            setError("Saved dashboard data could not be refreshed. Continue in demo mode or re-run setup.");
          });
      }
      return;
    }

    const freshState = createDashboardState();
    saveDashboardState(freshState);
    setState(freshState);
  }, []);

  async function refreshDashboardData(options?: { profile?: ReturnerProfile; playtime?: PlaytimeOption; forceMock?: boolean }) {
    setLoading(true);
    setError("");

    try {
      const apiKey = options?.forceMock ? "" : getApiKeyLocally();
      const updatedState = await buildDashboardData({
        apiKey,
        profile: options?.profile ?? state.profile,
        playtime: options?.playtime ?? state.playtime,
        forceMock: options?.forceMock ?? !apiKey
      });

      saveDashboardState(updatedState);
      setState(updatedState);
    } catch {
      setError("Returner Mode could not refresh account data. Check permissions, try again, or continue in demo mode.");
    } finally {
      setLoading(false);
    }
  }

  async function updateReturnerChoices(profile: ReturnerProfile, playtime: PlaytimeOption) {
    await refreshDashboardData({
      profile,
      playtime,
      forceMock: state.mockMode
    });
  }

  async function clearStoredApiKey() {
    clearApiKey();
    await refreshDashboardData({
      forceMock: true
    });
  }

  function replaceState(updatedState: DashboardState) {
    saveDashboardState(updatedState);
    setState(updatedState);
  }

  return {
    state,
    loading,
    error,
    clearStoredApiKey,
    refreshDashboardData,
    replaceState,
    updateReturnerChoices
  };
}
