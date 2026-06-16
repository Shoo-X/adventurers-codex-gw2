import type { PlaytimeOption, ReturnerProfile } from "@/types";

export const returnerProfiles: Array<{
  id: ReturnerProfile;
  label: string;
  description: string;
}> = [
  {
    id: "years-away",
    label: "I have not played in years.",
    description: "Rebuild context gently before chasing systems."
  },
  {
    id: "basics-lost",
    label: "I remember basics but feel lost.",
    description: "Refresh core loops and reduce decision fatigue."
  },
  {
    id: "efficient-progression",
    label: "I want efficient progression.",
    description: "Prioritize account value and focused upgrades."
  },
  {
    id: "casual-exploration",
    label: "I want casual exploration.",
    description: "Find low-pressure goals with satisfying variety."
  },
  {
    id: "endgame-preparation",
    label: "I want endgame preparation.",
    description: "Prepare gear, builds, and confidence for group content."
  }
];

export const playtimeOptions: Array<{
  id: PlaytimeOption;
  label: string;
}> = [
  { id: "30", label: "30 minutes" },
  { id: "60", label: "60 minutes" },
  { id: "90", label: "90 minutes" },
  { id: "120", label: "2 hours" },
  { id: "weekend", label: "Weekend session" }
];

export const profileLabels = Object.fromEntries(returnerProfiles.map((profile) => [profile.id, profile.label])) as Record<
  ReturnerProfile,
  string
>;

export const playtimeLabels = Object.fromEntries(playtimeOptions.map((option) => [option.id, option.label])) as Record<
  PlaytimeOption,
  string
>;
