import { buildMockAccountSnapshot } from "@/lib/gw2/api";
import type {
  DashboardState,
  Gw2Account,
  Gw2Character,
  Gw2InventoryItem,
  PlaytimeOption,
  ReturnerPriority,
  ReturnerProfile,
  SessionPlan
} from "@/types";

export function generateReturnerPriorities(
  account: Gw2Account,
  characters: Gw2Character[],
  inventoryPreview: Gw2InventoryItem[],
  profile: ReturnerProfile
): ReturnerPriority[] {
  const hasLevel80 = characters.some((character) => character.level === 80);
  const oldestCharacter = [...characters].sort((a, b) => b.age - a.age)[0];
  const inventoryCount = inventoryPreview.reduce((total, item) => total + item.count, 0);

  const priorities: ReturnerPriority[] = [
    {
      id: "choose-main",
      title: hasLevel80 ? "Pick one level 80 as your anchor" : "Choose the character that feels easiest to relearn",
      why: oldestCharacter
        ? `${oldestCharacter.name} is a strong candidate because they already have history, unlocks, and enough context to rebuild from.`
        : "One anchor character keeps the first session calm and prevents account-wide overwhelm.",
      effort: "Low",
      category: "Characters",
      confidence: 92
    },
    {
      id: "inventory-triage",
      title: "Sort only the obvious inventory items",
      why: `${inventoryCount.toLocaleString()} previewed item stacks are enough to start with broad categories. Keep rare crafting materials and defer edge cases.`,
      effort: "Medium",
      category: "Inventory",
      confidence: 86
    },
    {
      id: "account-map",
      title: "Relearn your account map before optimizing",
      why: `Your account has ${account.access.length} expansion unlocks and ${account.fractal_level} fractal levels, so the first win is understanding options, not finishing everything.`,
      effort: "Low",
      category: "Account",
      confidence: 90
    },
    {
      id: "small-goal",
      title: "Set one visible goal for tonight",
      why: "Returner Mode works best when the session ends with a small completed loop instead of a giant backlog.",
      effort: "Low",
      category: "Comfort",
      confidence: 95
    },
    {
      id: profile === "endgame-preparation" ? "build-check" : "story-map",
      title: profile === "endgame-preparation" ? "Check build and gear basics" : "Open the story journal only as a map",
      why:
        profile === "endgame-preparation"
          ? "Before endgame content, confirm your role, gear rarity, trait lines, and utility skills without chasing a perfect benchmark."
          : "Story progress is useful orientation, but it should not become tonight's entire project.",
      effort: "Medium",
      category: "Progression",
      confidence: 82
    }
  ];

  if (profile === "efficient-progression") {
    return priorities.map((priority) =>
      priority.id === "small-goal"
        ? {
            ...priority,
            title: "Choose one account-value progression track",
            why: "Focus on one track such as mastery, ascended gear, or story unlocks so each session produces durable value.",
            category: "Progression",
            confidence: 91
          }
        : priority
    );
  }

  return priorities;
}

export function generateSessionPlan(profile: ReturnerProfile, playtime: PlaytimeOption): SessionPlan {
  const minutes = playtime === "weekend" ? 180 : Number(playtime);
  const intro = Math.max(5, Math.round(minutes * 0.15));
  const play = Math.max(15, Math.round(minutes * 0.55));
  const cleanup = Math.max(5, minutes - intro - play);

  return {
    playtime,
    title: playtime === "weekend" ? "Weekend Reorientation Run" : `${minutes}-Minute Returner Reset`,
    summary:
      profile === "casual-exploration"
        ? "A relaxed route that favors curiosity, map movement, and a tidy ending."
        : "A focused session that rebuilds confidence without turning your account into homework.",
    steps: [
      {
        id: "warmup",
        minutes: intro,
        title: "Warm up in a safe hub",
        detail: "Log into your anchor character, check equipment without changing everything, and read the top priorities once."
      },
      {
        id: "main-loop",
        minutes: play,
        title:
          profile === "endgame-preparation"
            ? "Practice your build in forgiving content"
            : "Complete one familiar open-world loop",
        detail:
          profile === "efficient-progression"
            ? "Choose one mastery, story step, or daily objective that supports account progress."
            : "Pick a map or story step that feels inviting and stop after one clean completion."
      },
      {
        id: "closeout",
        minutes: cleanup,
        title: "Bank, salvage, and write one next step",
        detail: "Deposit materials, keep anything uncertain, and leave tomorrow-you a single note instead of a giant list."
      }
    ],
    checklist: [
      { id: "anchor", label: "Anchor character chosen", complete: false },
      { id: "materials", label: "Materials deposited", complete: false },
      { id: "one-goal", label: "One goal completed", complete: false },
      { id: "next-note", label: "Next session note written", complete: false }
    ]
  };
}

export function createDashboardState(
  input?: Partial<Pick<DashboardState, "account" | "characters" | "inventoryPreview" | "inventoryDecoder" | "tokenInfo" | "profile" | "playtime" | "mockMode">>
): DashboardState {
  const base = buildMockAccountSnapshot();
  const profile = input?.profile ?? base.profile;
  const playtime = input?.playtime ?? base.playtime;
  const account = input?.account ?? base.account;
  const characters = input?.characters ?? base.characters;
  const inventoryPreview = input?.inventoryPreview ?? base.inventoryPreview;

  return {
    ...base,
    ...input,
    account,
    characters,
    inventoryPreview,
    profile,
    playtime,
    priorities: generateReturnerPriorities(account, characters, inventoryPreview, profile),
    sessionPlan: generateSessionPlan(profile, playtime),
    updatedAt: new Date().toISOString()
  };
}
