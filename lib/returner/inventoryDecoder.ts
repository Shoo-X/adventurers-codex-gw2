import type {
  DecodedInventoryItem,
  Gw2AccountSnapshot,
  Gw2BankSlot,
  Gw2EquipmentItem,
  Gw2InventorySlot,
  Gw2ItemDetails,
  Gw2MaterialSlot,
  InventoryConfidence,
  InventoryDecisionCategory,
  InventoryDecoderReport,
  InventoryItemSource,
  ReturnerRawData
} from "@/types";

type SourceStack = {
  itemId: number;
  quantity: number;
  source: InventoryItemSource;
  binding?: string;
};

const INVENTORY_CATEGORIES: InventoryDecisionCategory[] = [
  "High caution / do not delete casually",
  "Review before deleting",
  "Likely useful",
  "Gear and equipment",
  "Consumables",
  "Crafting materials",
  "Currency-like items",
  "Collection or achievement-related",
  "Junk / low concern",
  "Unknown"
];

const HIGH_CAUTION_RARITIES = new Set(["Rare", "Exotic", "Ascended", "Legendary"]);
const GEAR_TYPES = new Set(["Armor", "Weapon", "Trinket", "Back"]);
const CONSUMABLE_TYPES = new Set(["Consumable", "Food", "Utility", "UpgradeComponent"]);
const PROTECTED_FLAGS = new Set([
  "AccountBound",
  "AccountBindOnUse",
  "AccountBoundOnUse",
  "SoulbindOnAcquire",
  "SoulBindOnUse",
  "Soulbound",
  "Unique",
  "NoSell",
  "DeleteWarning"
]);

export const inventoryCategoryReasons: Record<InventoryDecisionCategory, string> = {
  "High caution / do not delete casually": "Valuable, bound, rare, unique, or unclear items deserve deliberate review.",
  "Review before deleting": "These items need a second look because their purpose is not obvious enough for a quick decision.",
  "Likely useful": "These items probably support a normal account activity, but should still be handled intentionally.",
  "Gear and equipment": "Gear can matter for builds, skins, characters, or stats, so avoid rushed cleanup decisions.",
  Consumables: "Consumables are usually boosters, containers, food, utilities, or unlock helpers.",
  "Crafting materials": "Materials are usually best deposited, stored, or reviewed later instead of panic-sold.",
  "Currency-like items": "Currency-like items often belong to vendors, maps, festivals, or account progression systems.",
  "Collection or achievement-related": "Collection items can be hard to replace or tied to long-term unlocks.",
  "Junk / low concern": "These look lower concern, but the app still recommends review rather than automatic deletion.",
  Unknown: "Item details are missing, so the safest advice is to keep and review later."
};

function isPresentSlot(slot: Gw2InventorySlot | Gw2BankSlot | Gw2MaterialSlot | Gw2EquipmentItem | null | undefined): slot is
  | Gw2InventorySlot
  | Gw2BankSlot
  | Gw2MaterialSlot
  | Gw2EquipmentItem {
  return typeof slot?.id === "number" && Number.isFinite(slot.id) && slot.id > 0;
}

function addSourceStack(stacks: SourceStack[], slot: Gw2InventorySlot | Gw2BankSlot | Gw2MaterialSlot | Gw2EquipmentItem | null | undefined, source: InventoryItemSource) {
  if (!isPresentSlot(slot)) {
    return;
  }

  const itemId = slot.id;

  if (typeof itemId !== "number") {
    return;
  }

  stacks.push({
    itemId,
    quantity: "count" in slot && typeof slot.count === "number" ? slot.count : 1,
    source,
    binding: "binding" in slot ? slot.binding : undefined
  });
}

function collectSourceStacks(rawData: ReturnerRawData): SourceStack[] {
  const stacks: SourceStack[] = [];

  for (const character of rawData.characters ?? []) {
    for (const bag of character.bags ?? []) {
      for (const slot of bag?.inventory ?? []) {
        addSourceStack(stacks, slot, {
          sourceType: "Character inventory",
          name: character.name,
          quantity: slot?.count ?? 0
        });
      }
    }

    for (const equipment of character.equipment ?? []) {
      addSourceStack(stacks, equipment, {
        sourceType: "Equipped gear",
        name: character.name,
        quantity: 1
      });
    }
  }

  for (const slot of rawData.bank ?? []) {
    addSourceStack(stacks, slot, {
      sourceType: "Bank",
      name: "Account bank",
      quantity: slot?.count ?? 0
    });
  }

  for (const material of rawData.materials ?? []) {
    addSourceStack(stacks, material, {
      sourceType: "Material storage",
      name: "Material storage",
      quantity: material?.count ?? 0
    });
  }

  return stacks;
}

function includesText(item: Gw2ItemDetails, pattern: RegExp) {
  return pattern.test(`${item.name} ${item.description ?? ""}`.toLowerCase());
}

function hasProtectedFlag(item: Gw2ItemDetails) {
  return item.flags.some((flag) => PROTECTED_FLAGS.has(flag));
}

function hasProtectedBinding(bindings: string[]) {
  return bindings.some((binding) => binding === "Account" || binding === "Character");
}

function isHighCaution(item: Gw2ItemDetails | undefined, bindings: string[]) {
  if (!item) {
    return true;
  }

  return HIGH_CAUTION_RARITIES.has(item.rarity) || hasProtectedFlag(item) || hasProtectedBinding(bindings);
}

function isCurrencyLike(item: Gw2ItemDetails) {
  return item.type === "Currency" || includesText(item, /token|coin|shard|writ|voucher|ticket|laurel|magnetite|currency|favor|seal/);
}

function isCollectionRelated(item: Gw2ItemDetails) {
  return includesText(item, /collection|achievement|unlock|skin|wardrobe|miniature|novelty|legendary/);
}

function classifyResolvedItem(
  item: Gw2ItemDetails | undefined,
  bindings: string[]
): { category: InventoryDecisionCategory; confidence: InventoryConfidence; reason: string; highCaution: boolean } {
  if (!item) {
    return {
      category: "Unknown",
      confidence: "Low",
      reason: "The API did not return item details, so Adventurer's Codex cannot safely infer its purpose.",
      highCaution: true
    };
  }

  const highCaution = isHighCaution(item, bindings);

  if (item.type === "CraftingMaterial") {
    return {
      category: "Crafting materials",
      confidence: "High",
      reason: highCaution
        ? "This is a material with rarity or binding signals. Deposit or review it rather than selling it casually."
        : "This is a crafting material. Materials are usually better stored than handled during a rushed cleanup.",
      highCaution
    };
  }

  if (GEAR_TYPES.has(item.type)) {
    return {
      category: "Gear and equipment",
      confidence: "High",
      reason: highCaution
        ? "This is gear with rarity or binding signals, which can matter for builds, skins, or character setup."
        : "This is gear. Review stats, skins, and character use before deciding what to do with it.",
      highCaution
    };
  }

  if (isCurrencyLike(item)) {
    return {
      category: "Currency-like items",
      confidence: "Medium",
      reason: "This looks like a map, vendor, festival, or progression currency. It is better understood after you pick a goal.",
      highCaution: true
    };
  }

  if (isCollectionRelated(item)) {
    return {
      category: "Collection or achievement-related",
      confidence: "Medium",
      reason: "The name or description suggests a collection, skin, unlock, or achievement purpose.",
      highCaution: true
    };
  }

  if (CONSUMABLE_TYPES.has(item.type)) {
    return {
      category: "Consumables",
      confidence: "Medium",
      reason: highCaution
        ? "This consumable has rarity or binding signals, so read it before using, selling, or discarding it."
        : "This is probably used for a temporary effect, unlock, container result, or account convenience.",
      highCaution
    };
  }

  if (item.type === "Container" || item.type === "Bag" || item.type === "Tool" || item.type === "Gathering") {
    return {
      category: "Likely useful",
      confidence: "Medium",
      reason: "This looks like a container, bag, or tool. Put it in a later review pile instead of treating it as junk.",
      highCaution
    };
  }

  if (!highCaution && (item.rarity === "Junk" || item.type === "Trophy") && item.vendor_value > 0) {
    return {
      category: "Junk / low concern",
      confidence: item.rarity === "Junk" ? "High" : "Medium",
      reason: "This has low-risk vendor-style signals, but the app still recommends review rather than automatic deletion.",
      highCaution: false
    };
  }

  if (highCaution) {
    return {
      category: "High caution / do not delete casually",
      confidence: "High",
      reason: "This item is rare, valuable, bound, unique, or unclear enough that it should not be cleaned up casually.",
      highCaution: true
    };
  }

  return {
    category: "Review before deleting",
    confidence: "Low",
    reason: "The item has no obvious safe-cleanup signal, so the conservative choice is to review it later.",
    highCaution: false
  };
}

function mergeSources(stacks: SourceStack[]) {
  const merged = new Map<string, InventoryItemSource>();

  for (const stack of stacks) {
    const key = `${stack.source.sourceType}:${stack.source.name}`;
    const existing = merged.get(key);

    if (existing) {
      existing.quantity += stack.quantity;
    } else {
      merged.set(key, { ...stack.source, quantity: stack.quantity });
    }
  }

  return Array.from(merged.values()).sort((left, right) => right.quantity - left.quantity);
}

function buildStartHere(report: Pick<InventoryDecoderReport, "summary" | "items">): InventoryDecoderReport["startHere"] {
  const highCautionCount = report.summary.highCautionItems;
  const unknownCount = report.summary.unknownItems;
  const materialCount = report.items.filter((item) => item.category === "Crafting materials").length;
  const clutteredSources = new Set(
    report.items.flatMap((item) => (item.highCaution ? [] : item.sources.filter((source) => source.sourceType === "Character inventory").map((source) => source.name)))
  );

  return [
    {
      id: "protect-caution",
      title: highCautionCount > 0 ? `Protect ${highCautionCount} high-caution stacks first` : "No high-caution stacks stood out",
      reason:
        highCautionCount > 0
          ? "Start by mentally labeling these as review-only so cleanup does not touch valuable or bound items."
          : "The decoder did not find obvious high-caution stacks, but uncertain items should still be reviewed."
    },
    {
      id: "deposit-materials",
      title: materialCount > 0 ? "Deposit or group materials before sorting" : "Material data is limited",
      reason:
        materialCount > 0
          ? "Materials are usually the safest first clutter reducer because storage explains them better than inventory does."
          : "Material storage may be empty or unavailable, so skip material optimization for now."
    },
    {
      id: "unknowns-later",
      title: unknownCount > 0 ? `Leave ${unknownCount} unknown stacks for later` : "Unknowns are under control",
      reason:
        unknownCount > 0
          ? "Unknown items are not bad; they just need better context before any decision."
          : "With few unknowns, focus on character comfort and a small play session."
    },
    {
      id: "source-focus",
      title: clutteredSources.size > 0 ? `Start with ${Array.from(clutteredSources)[0]}` : "Use one container at a time",
      reason: "A single character or container keeps cleanup from turning into account-wide inventory homework."
    }
  ];
}

export function buildInventoryDecoderReport(rawData: ReturnerRawData = {}, snapshot?: Pick<Gw2AccountSnapshot, "inventoryPressureScore" | "itemDetailsById">): InventoryDecoderReport {
  const itemDetailsById =
    snapshot?.itemDetailsById ??
    (rawData.itemDetails ?? []).reduce<Record<number, Gw2ItemDetails>>((detailsById, details) => {
      detailsById[details.id] = details;
      return detailsById;
    }, {});
  const stacksByItemId = collectSourceStacks(rawData).reduce<Map<number, SourceStack[]>>((groups, stack) => {
    const existing = groups.get(stack.itemId) ?? [];
    existing.push(stack);
    groups.set(stack.itemId, existing);
    return groups;
  }, new Map());

  const items: DecodedInventoryItem[] = Array.from(stacksByItemId.entries())
    .map(([itemId, stacks]) => {
      const details = itemDetailsById[itemId];
      const bindings = stacks.flatMap((stack) => (stack.binding ? [stack.binding] : []));
      const classification = classifyResolvedItem(details, bindings);
      const quantity = stacks.reduce((total, stack) => total + stack.quantity, 0);

      return {
        id: `inventory-${itemId}`,
        itemId,
        itemName: details?.name ?? `Unknown item ${itemId}`,
        quantity,
        rarity: details?.rarity,
        type: details?.type,
        level: details?.level,
        icon: details?.icon,
        category: classification.category,
        confidence: classification.confidence,
        reason: classification.reason,
        highCaution: classification.highCaution,
        flags: details?.flags ?? [],
        sources: mergeSources(stacks),
        description: details?.description
      };
    })
    .sort((left, right) => {
      if (left.highCaution !== right.highCaution) {
        return left.highCaution ? -1 : 1;
      }

      return right.quantity - left.quantity;
    });
  const categories = INVENTORY_CATEGORIES.map((category) => {
    const categoryItems = items.filter((item) => item.category === category);

    return {
      category,
      count: categoryItems.length,
      quantity: categoryItems.reduce((total, item) => total + item.quantity, 0),
      reason: inventoryCategoryReasons[category]
    };
  });
  const summary = {
    totalItemsAnalyzed: items.reduce((total, item) => total + item.quantity, 0),
    uniqueItems: items.length,
    highCautionItems: items.filter((item) => item.highCaution).length,
    unknownItems: items.filter((item) => item.category === "Unknown").length,
    inventoryPressureScore: snapshot?.inventoryPressureScore ?? 0
  };

  return {
    summary,
    items,
    categories,
    startHere: buildStartHere({ summary, items })
  };
}

export function classifyInventoryItem(item: Gw2ItemDetails): InventoryDecisionCategory {
  return classifyResolvedItem(item, []).category;
}
