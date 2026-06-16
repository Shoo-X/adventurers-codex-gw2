import { generateSessionPlan } from "@/lib/returner/sessionPlan";
import type { Gw2ItemDetails, PlaytimeOption } from "@/types";
import type {
  CharacterRecommendation,
  Gw2AccountSnapshot,
  InventoryDecisionCategory,
  InventoryInsight,
  NormalizedCharacterSummary,
  ReturnerPriorityAnalysis,
  ReturnerReport,
  ReturnerUserPreferences,
  SessionPlanTask
} from "@/types/returner";

const HIGH_VALUE_RARITIES = new Set(["Rare", "Exotic", "Ascended", "Legendary"]);
const PROTECTED_FLAGS = new Set([
  "AccountBound",
  "SoulbindOnAcquire",
  "SoulBindOnUse",
  "AccountBindOnUse",
  "AccountBoundOnUse",
  "NoSell",
  "Unique"
]);

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function hasProtectedFlag(item: Gw2ItemDetails) {
  return item.flags.some((flag) => PROTECTED_FLAGS.has(flag));
}

function isCurrencyLike(item: Gw2ItemDetails) {
  const searchable = `${item.name} ${item.description ?? ""}`.toLowerCase();
  return item.type === "Currency" || /token|coin|shard|writ|voucher|ticket|magnetite|gaeting|laurel/.test(searchable);
}

export function classifyInventoryItem(item: Gw2ItemDetails): InventoryDecisionCategory {
  if (HIGH_VALUE_RARITIES.has(item.rarity) || hasProtectedFlag(item)) {
    if (item.type === "CraftingMaterial") {
      return "Crafting material";
    }

    if (item.type === "Armor" || item.type === "Weapon" || item.type === "Trinket" || item.type === "Back") {
      return "Gear/equipment";
    }

    return "Review before deleting";
  }

  if (item.type === "CraftingMaterial") {
    return "Crafting material";
  }

  if (item.type === "Armor" || item.type === "Weapon" || item.type === "Trinket" || item.type === "Back") {
    return "Gear/equipment";
  }

  if (item.type === "Consumable" || item.type === "Food" || item.type === "Utility") {
    return "Consumable";
  }

  if (isCurrencyLike(item)) {
    return "Currency-like item";
  }

  if (item.type === "Trophy" && /collection|achievement|unlock|skin/.test(`${item.name} ${item.description ?? ""}`.toLowerCase())) {
    return "Collection/achievement-related";
  }

  if (item.type === "Container") {
    return "Review before deleting";
  }

  if ((item.rarity === "Junk" || item.rarity === "Basic") && item.vendor_value > 0 && !hasProtectedFlag(item)) {
    return "Likely safe to sell";
  }

  if (item.type === "Bag" || item.type === "Gathering" || item.type === "Tool") {
    return "Keep";
  }

  return "Review before deleting";
}

function getInventoryReason(item: Gw2ItemDetails, category: InventoryDecisionCategory) {
  if (category === "Likely safe to sell") {
    return "This is low-rarity, has vendor value, and does not show protective account-binding flags.";
  }

  if (category === "Crafting material" || category === "Store/material") {
    return "Material-style items are usually better stored or reviewed later than sold under pressure.";
  }

  if (category === "Gear/equipment") {
    return "Gear can matter for builds, skins, or character setup, so avoid deleting it during a returner pass.";
  }

  if (category === "Currency-like item") {
    return "Currency-like items often belong to vendors, collections, or progression systems.";
  }

  if (category === "Collection/achievement-related") {
    return "Collection and achievement items can be annoying to replace, so review them before deleting.";
  }

  if (HIGH_VALUE_RARITIES.has(item.rarity) || hasProtectedFlag(item)) {
    return "This item is valuable, bound, or unclear enough that Returner Mode should not recommend deletion.";
  }

  return "This item needs a second look before any sell or delete decision.";
}

function buildInventoryInsights(snapshot: Gw2AccountSnapshot): InventoryInsight[] {
  const itemInsights = Object.values(snapshot.itemDetailsById).map((item) => {
    const category = classifyInventoryItem(item);

    return {
      id: `item-${item.id}`,
      itemId: item.id,
      itemName: item.name,
      category,
      title: `${item.name}: ${category}`,
      reason: getInventoryReason(item, category),
      confidence: category === "Likely safe to sell" ? "Medium" : "High",
      riskLevel: category === "Likely safe to sell" ? "Low" : "Medium"
    } satisfies InventoryInsight;
  });

  const pressureInsight: InventoryInsight = {
    id: "inventory-pressure",
    category: "Review before deleting",
    title: `Inventory pressure is ${snapshot.inventoryPressureScore}/100`,
    reason:
      snapshot.inventoryPressureScore >= 75
        ? "Start with material deposit and obvious containers, then stop before making risky deletion choices."
        : "Inventory pressure is manageable enough to sort slowly and safely.",
    confidence: "High",
    riskLevel: snapshot.inventoryPressureScore >= 75 ? "Medium" : "Low"
  };

  return [pressureInsight, ...itemInsights].slice(0, 12);
}

function rankCharacter(character: NormalizedCharacterSummary) {
  return character.level * 3 + character.age / 100000 + character.equipmentItemCount * 2 - character.inventoryPressureScore / 4;
}

function buildCharacterRecommendations(snapshot: Gw2AccountSnapshot): CharacterRecommendation[] {
  const mainCandidateNames = new Set(snapshot.likelyMainCandidates.map((character) => character.name));

  return [...snapshot.characters]
    .sort((left, right) => rankCharacter(right) - rankCharacter(left))
    .map((character) => {
      const tags: CharacterRecommendation["tags"] = [];

      if (mainCandidateNames.has(character.name)) {
        tags.push("likely main candidate");
      }

      if (character.level === 80) {
        tags.push("max-level character");
      }

      if (character.inventoryPressureScore >= 75) {
        tags.push("inventory-cluttered character");
      }

      if (character.level >= 70 && character.inventoryPressureScore < 75) {
        tags.push("good character to relearn on");
      }

      if (character.level < 80 || character.inventoryPressureScore < 60) {
        tags.push("low-risk practice character");
      }

      return {
        characterName: character.name,
        tags,
        suggestedNextAction:
          character.inventoryPressureScore >= 75
            ? "Deposit materials and clear only obvious inventory clutter before playing."
            : character.level === 80
              ? "Use this character for a familiar open-world loop and a gentle build check."
              : "Use this character for low-pressure movement, combat, and map relearning.",
        confidence: mainCandidateNames.has(character.name) ? "High" : "Medium"
      } satisfies CharacterRecommendation;
    });
}

function buildTopPriorities(snapshot: Gw2AccountSnapshot): ReturnerPriorityAnalysis[] {
  const priorities: ReturnerPriorityAnalysis[] = [];
  const anchor = snapshot.likelyMainCandidates[0];

  priorities.push({
    id: "anchor-character",
    title: anchor ? `Start with ${anchor.name}` : "Choose one anchor character",
    reason: anchor
      ? `${anchor.name} has the strongest mix of level, history, and account context for relearning.`
      : "One character keeps the first session calm and prevents account-wide overwhelm.",
    category: "Characters",
    effort: "Low",
    confidence: anchor ? "High" : "Medium"
  });

  priorities.push({
    id: "inventory-safety-pass",
    title: "Do one conservative inventory pass",
    reason:
      snapshot.inventoryPressureScore >= 75
        ? "Inventory pressure is high, so reduce visible clutter without deleting risky items."
        : "A small safe sort will make the next session easier without turning tonight into inventory work.",
    category: "Inventory",
    effort: snapshot.inventoryPressureScore >= 75 ? "Medium" : "Low",
    confidence: "High"
  });

  if (snapshot.walletSummary.entryCount > 0) {
    priorities.push({
      id: "wallet-orientation",
      title: "Skim currencies, do not optimize them",
      reason: `${snapshot.walletSummary.entryCount} wallet entries are visible. Treat them as orientation, not a shopping list.`,
      category: "Currency",
      effort: "Low",
      confidence: "Medium"
    });
  }

  priorities.push({
    id: "progression-map",
    title: "Pick one progression lane",
    reason:
      snapshot.achievementSummary.totalTracked > 0
        ? "Achievement progress is available, but the best returner move is one visible lane, not all unfinished goals."
        : "Progression data is limited, so choose a simple story, map, or mastery lane in-game.",
    category: "Progression",
    effort: "Medium",
    confidence: "Medium"
  });

  priorities.push({
    id: "ignore-perfect-play",
    title: "Ignore perfect builds for the first session",
    reason: "Confidence and orientation matter more than a benchmark setup on day one.",
    category: "Comfort",
    effort: "Low",
    confidence: "High"
  });

  return priorities;
}

function buildCurrencyInsights(snapshot: Gw2AccountSnapshot): ReturnerPriorityAnalysis[] {
  if (snapshot.walletSummary.entryCount === 0 && snapshot.materialSummary.stackCount === 0) {
    return [
      {
        id: "currency-unavailable",
        title: "Currency data is unavailable or empty",
        reason: "This may be missing wallet/material permissions. The app can still build a character-first plan.",
        category: "Currency",
        effort: "Low",
        confidence: "Medium"
      }
    ];
  }

  return [
    {
      id: "materials-first",
      title: "Deposit and review materials before spending",
      reason: `${snapshot.materialSummary.stackCount} material stacks are visible. Materials are usually safer to store than sell.`,
      category: "Currency",
      effort: "Low",
      confidence: "High"
    },
    {
      id: "wallet-later",
      title: "Do not optimize every currency yet",
      reason: `${snapshot.walletSummary.entryCount} wallet entries are visible. Most can wait until you pick a goal.`,
      category: "Currency",
      effort: "Low",
      confidence: "High"
    }
  ];
}

function buildProgressionInsights(snapshot: Gw2AccountSnapshot): ReturnerPriorityAnalysis[] {
  return [
    {
      id: "expansion-context",
      title: snapshot.access.length > 0 ? "Use expansions as a map, not a backlog" : "Confirm expansion access in-game",
      reason:
        snapshot.access.length > 0
          ? `This account shows ${snapshot.access.length} access flags. That is enough to create many choices, so pick one lane.`
          : "Expansion access is unavailable or empty, so avoid making assumptions about long-term goals.",
      category: "Progression",
      effort: "Low",
      confidence: snapshot.access.length > 0 ? "High" : "Low"
    },
    {
      id: "achievement-context",
      title: "Treat achievements as context",
      reason:
        snapshot.achievementSummary.totalTracked > 0
          ? `${snapshot.achievementSummary.completed} of ${snapshot.achievementSummary.totalTracked} tracked achievements are complete in the available API data.`
          : "Achievement data is missing, so defer achievement planning until permissions or in-game context are clearer.",
      category: "Progression",
      effort: "Low",
      confidence: "Medium"
    }
  ];
}

function buildSevenDayPlan(report: Omit<ReturnerReport, "suggestedFirstSessionPlan" | "sevenDayReturnPlan">): SessionPlanTask[] {
  const anchor = report.characterRecommendations[0]?.characterName ?? "your anchor character";

  return [
    {
      id: "day-1-anchor",
      timeBlock: "Day 1",
      taskTitle: `Relearn ${anchor}`,
      reason: "Start by rebuilding muscle memory and account context.",
      confidence: "High"
    },
    {
      id: "day-2-inventory",
      timeBlock: "Day 2",
      taskTitle: "Run a conservative inventory pass",
      reason: "Reduce clutter without risky deletions.",
      confidence: "High",
      warning: "Review uncertain items instead of deleting them."
    },
    {
      id: "day-3-build",
      timeBlock: "Day 3",
      taskTitle: "Check gear and traits lightly",
      reason: "You only need a comfortable baseline, not a perfect build.",
      confidence: "Medium"
    },
    {
      id: "day-4-story-map",
      timeBlock: "Day 4",
      taskTitle: "Choose one story or map lane",
      reason: "One lane makes the account feel navigable again.",
      confidence: "Medium"
    },
    {
      id: "day-5-currency",
      timeBlock: "Day 5",
      taskTitle: "Review currencies tied to your chosen lane",
      reason: "Currencies become useful once they answer a concrete goal.",
      confidence: "Medium"
    },
    {
      id: "day-6-group-ready",
      timeBlock: "Day 6",
      taskTitle: "Try one forgiving group or event loop",
      reason: "Low-pressure repetition is the bridge back to harder content.",
      confidence: "Medium"
    },
    {
      id: "day-7-next-goal",
      timeBlock: "Day 7",
      taskTitle: "Pick next week's single goal",
      reason: "A single goal keeps momentum without recreating the backlog.",
      confidence: "High"
    }
  ];
}

function scoreAccountHealth(snapshot: Gw2AccountSnapshot) {
  const maxLevelBonus = snapshot.highestLevelCharacter ? Math.min(30, snapshot.highestLevelCharacter.level * 0.375) : 0;
  const accessBonus = Math.min(20, snapshot.access.length * 5);
  const characterBonus = Math.min(15, snapshot.characters.length * 5);
  const inventoryPenalty = snapshot.inventoryPressureScore * 0.2;
  const permissionPenalty = snapshot.missingPermissionWarnings.length * 4;
  const materialBonus = snapshot.materialSummary.stackCount > 0 ? 10 : 0;
  const achievementBonus = snapshot.achievementSummary.totalTracked > 0 ? 10 : 0;

  return clampScore(45 + maxLevelBonus + accessBonus + characterBonus + materialBonus + achievementBonus - inventoryPenalty - permissionPenalty);
}

function scoreOverwhelm(snapshot: Gw2AccountSnapshot) {
  return clampScore(
    snapshot.inventoryPressureScore * 0.55 +
      Math.min(20, snapshot.characters.length * 4) +
      Math.min(15, snapshot.walletSummary.entryCount * 1.5) +
      Math.min(15, snapshot.materialSummary.stackCount / 10) +
      snapshot.missingPermissionWarnings.length * 5
  );
}

function getFriendlySummary(snapshot: Gw2AccountSnapshot, accountHealthScore: number, overwhelmScore: number) {
  const accountName = snapshot.accountName ?? "this account";
  const anchor = snapshot.likelyMainCandidates[0]?.name;

  if (snapshot.characters.length === 0) {
    return `${accountName} has limited character data available, so Returner Mode should start with a gentle in-game orientation and avoid making risky assumptions.`;
  }

  return `${accountName} looks recoverable and playable. ${anchor ? `${anchor} is the best first anchor. ` : ""}Account health is ${accountHealthScore}/100 and overwhelm is ${overwhelmScore}/100, so the best move is a narrow first session: one character, one safe inventory pass, one clear goal.`;
}

export function analyzeReturnerAccount(
  snapshot: Gw2AccountSnapshot,
  userPreferences: ReturnerUserPreferences = {}
): ReturnerReport {
  const accountHealthScore = scoreAccountHealth(snapshot);
  const overwhelmScore = scoreOverwhelm(snapshot);
  const topPriorities = buildTopPriorities(snapshot);
  const characterRecommendations = buildCharacterRecommendations(snapshot);
  const inventoryInsights = buildInventoryInsights(snapshot);
  const currencyInsights = buildCurrencyInsights(snapshot);
  const progressionInsights = buildProgressionInsights(snapshot);
  const reportWithoutPlans = {
    friendlySummary: getFriendlySummary(snapshot, accountHealthScore, overwhelmScore),
    accountHealthScore,
    overwhelmScore,
    topPriorities,
    characterRecommendations,
    inventoryInsights,
    currencyInsights,
    progressionInsights,
    doNotWorryAboutYet: [
      "Perfect benchmark builds",
      "Legendary crafting",
      "Optimizing every currency",
      "Cleaning every bank tab",
      "Completing every old story step"
    ]
  };
  const suggestedFirstSessionPlan = generateSessionPlan(
    reportWithoutPlans as ReturnerReport,
    userPreferences.availablePlaytime ?? ("60" satisfies PlaytimeOption)
  );

  return {
    ...reportWithoutPlans,
    suggestedFirstSessionPlan,
    sevenDayReturnPlan: buildSevenDayPlan(reportWithoutPlans)
  };
}
