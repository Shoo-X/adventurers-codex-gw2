"use client";

import { useEffect, useState } from "react";
import { createDashboardState } from "@/lib/returner/analysis";
import { getDashboardState, saveDashboardState } from "@/lib/storage/local";
import type { DashboardState, PlaytimeOption, ReturnerProfile } from "@/types";

export function useDashboardState() {
  const [state, setState] = useState<DashboardState>(() => createDashboardState());

  useEffect(() => {
    const storedState = getDashboardState();

    if (storedState) {
      setState(storedState);
      return;
    }

    const freshState = createDashboardState();
    saveDashboardState(freshState);
    setState(freshState);
  }, []);

  function updateReturnerChoices(profile: ReturnerProfile, playtime: PlaytimeOption) {
    const updatedState = createDashboardState({
      ...state,
      profile,
      playtime
    });

    saveDashboardState(updatedState);
    setState(updatedState);
  }

  return {
    state,
    updateReturnerChoices
  };
}
