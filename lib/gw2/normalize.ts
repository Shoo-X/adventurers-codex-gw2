import type {
  Gw2AccountSnapshot,
  MaterialSummary,
  NormalizedCharacterSummary,
  ReturnerRawData,
  WalletSummary
} from "@/types/returner";
import type { Gw2Character, Gw2ItemDetails, Gw2MaterialSlot, Gw2WalletEntry } from "@/types";

const REQUIRED_PERMISSION_FIELDS: Array<{
  permission: string;
  field: keyof ReturnerRawData;
  label: string;
}> = [
  { permission: "account", field: "account", label: "Account overview is unavailable without account permission." },
  { permission: "characters", field: "characters", label: "Character details are unavailable without characters permission." },
  { permission: "inventories", field: "characters", label: "Character inventory details may be incomplete without inventories permission." },
  { permission: "wallet", field: "wallet", label: "Wallet and currency details are unavailable without wallet permission." },
  { permission: "progression", field: "achievements", label: "Achievement progress is unavailable without progression permission." }
];

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function hasPermission(rawData: ReturnerRawData, permission: string) {
  return rawData.tokenInfo?.permissions?.includes(permission) ?? false;
}

function countUsedSlots(character: Gw2Character) {
  return character.bags?.reduce((total, bag) => total + (bag?.inventory ?? []).filter((slot) => Boolean(slot?.id)).length, 0) ?? 0;
}

function countTotalSlots(character: Gw2Character) {
  return character.bags?.reduce((total, bag) => total + (bag?.size ?? 0), 0) ?? 0;
}

function summarizeCharacter(character: Gw2Character): NormalizedCharacterSummary {
  const inventorySlots = countTotalSlots(character);
  const usedInventorySlots = countUsedSlots(character);

  return {
    name: character.name,
    race: character.race,
    profession: character.profession,
    level: character.level,
    age: character.age,
    deaths: character.deaths,
    created: character.created,
    craftingDisciplines: character.crafting.map((craft) => `${craft.discipline} ${craft.rating}`),
    inventorySlots,
    usedInventorySlots,
    inventoryPressureScore: inventorySlots > 0 ? clampScore((usedInventorySlots / inventorySlots) * 100) : 0,
    equipmentItemCount: character.equipment?.length ?? 0
  };
}

function buildItemDetailsById(itemDetails: Gw2ItemDetails[] = []) {
  return itemDetails.reduce<Record<number, Gw2ItemDetails>>((detailsById, details) => {
    detailsById[details.id] = details;
    return detailsById;
  }, {});
}

function summarizeMaterials(materials: Gw2MaterialSlot[] = [], itemDetailsById: Record<number, Gw2ItemDetails>): MaterialSummary {
  const sortedMaterials = [...materials].sort((left, right) => right.count - left.count);

  return {
    stackCount: materials.length,
    totalCount: materials.reduce((total, material) => total + material.count, 0),
    topMaterials: sortedMaterials.slice(0, 8).map((material) => ({
      id: material.id,
      count: material.count,
      name: itemDetailsById[material.id]?.name
    }))
  };
}

function summarizeWallet(wallet: Gw2WalletEntry[] = []): WalletSummary {
  const sortedWallet = [...wallet].sort((left, right) => right.value - left.value);

  return {
    entryCount: wallet.length,
    totalValue: wallet.reduce((total, entry) => total + entry.value, 0),
    topCurrencies: sortedWallet.slice(0, 8)
  };
}

function buildMissingPermissionWarnings(rawData: ReturnerRawData) {
  return REQUIRED_PERMISSION_FIELDS.flatMap(({ permission, field, label }) => {
    const permissionMissing = rawData.tokenInfo ? !hasPermission(rawData, permission) : false;
    const dataMissing = rawData[field] === undefined;

    return permissionMissing || dataMissing ? [label] : [];
  });
}

function getLikelyMainCandidates(characters: NormalizedCharacterSummary[]) {
  return [...characters]
    .sort((left, right) => {
      const levelScore = right.level - left.level;

      if (levelScore !== 0) {
        return levelScore;
      }

      const equipmentScore = right.equipmentItemCount - left.equipmentItemCount;

      if (equipmentScore !== 0) {
        return equipmentScore;
      }

      return right.age - left.age;
    })
    .slice(0, 3);
}

export function buildGw2AccountSnapshot(rawData: ReturnerRawData = {}): Gw2AccountSnapshot {
  const itemDetailsById = buildItemDetailsById(rawData.itemDetails);
  const characters = (rawData.characters ?? []).map(summarizeCharacter);
  const totalInventorySlots = characters.reduce((total, character) => total + character.inventorySlots, 0);
  const usedInventorySlots = characters.reduce((total, character) => total + character.usedInventorySlots, 0);
  const likelyMainCandidates = getLikelyMainCandidates(characters);
  const completedAchievements = rawData.achievements?.filter((achievement) => achievement.done).length ?? 0;
  const inProgressAchievements =
    rawData.achievements?.filter((achievement) => !achievement.done && (achievement.current ?? 0) > 0).length ?? 0;
  const totalAchievements = rawData.achievements?.length ?? 0;

  return {
    accountName: rawData.account?.name,
    world: rawData.account?.world,
    created: rawData.account?.created,
    access: rawData.account?.access ?? [],
    characters,
    highestLevelCharacter: likelyMainCandidates[0],
    likelyMainCandidates,
    totalInventorySlots,
    usedInventorySlots,
    inventoryPressureScore: totalInventorySlots > 0 ? clampScore((usedInventorySlots / totalInventorySlots) * 100) : 0,
    bankItemCount: rawData.bank?.filter((slot) => Boolean(slot?.id)).length ?? 0,
    materialSummary: summarizeMaterials(rawData.materials, itemDetailsById),
    walletSummary: summarizeWallet(rawData.wallet),
    achievementSummary: {
      totalTracked: totalAchievements,
      completed: completedAchievements,
      inProgress: inProgressAchievements,
      completionPercent: totalAchievements > 0 ? clampScore((completedAchievements / totalAchievements) * 100) : 0
    },
    missingPermissionWarnings: buildMissingPermissionWarnings(rawData),
    itemDetailsById
  };
}
