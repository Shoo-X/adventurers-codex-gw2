import {
  fetchAccount,
  fetchAccountAchievements,
  fetchAccountBank,
  fetchAccountMaterials,
  fetchAccountWallet,
  fetchCharacter,
  fetchCharacterEquipment,
  fetchCharacterInventory,
  fetchCharacterNames,
  fetchItemDetails,
  validateApiKey
} from "@/lib/gw2/api";
import { buildGw2AccountSnapshot } from "@/lib/gw2/normalize";
import { createDashboardState } from "@/lib/returner/analysis";
import { analyzeReturnerAccount } from "@/lib/returner/analyze";
import { buildInventoryDecoderReport } from "@/lib/returner/inventoryDecoder";
import { mockAccount, mockCharacters, mockItems, mockTokenInfo } from "@/data/mock/gw2";
import type {
  DashboardState,
  Gw2Account,
  Gw2AchievementProgress,
  Gw2BankSlot,
  Gw2Character,
  Gw2InventorySlot,
  Gw2ItemDetails,
  Gw2MaterialSlot,
  Gw2TokenInfo,
  Gw2WalletEntry,
  PlaytimeOption,
  ReturnerProfile
} from "@/types";
import type { ReturnerRawData } from "@/types/returner";

type DashboardBuildInput = {
  apiKey?: string;
  profile: ReturnerProfile;
  playtime: PlaytimeOption;
  tokenInfo?: Gw2TokenInfo;
  forceMock?: boolean;
};

type OptionalData<T> = {
  data?: T;
  warning?: string;
};

const emptyAccount: Gw2Account = {
  id: "unknown-account",
  name: "Unknown account",
  age: 0,
  world: 0,
  guilds: [],
  created: new Date().toISOString(),
  access: [],
  commander: false,
  fractal_level: 0,
  daily_ap: 0,
  monthly_ap: 0,
  wvw_rank: 0
};

async function readOptional<T>(reader: () => Promise<T>, warning: string): Promise<OptionalData<T>> {
  try {
    return {
      data: await reader()
    };
  } catch {
    return {
      warning
    };
  }
}

function getInventoryItemIds(items: Array<{ id?: number } | null | undefined>) {
  return items.flatMap((item) => (typeof item?.id === "number" ? [item.id] : []));
}

function getCharacterInventory(character: Gw2Character) {
  return character.bags?.flatMap((bag) => (bag?.inventory ?? []).filter(Boolean) as Gw2InventorySlot[]) ?? [];
}

function getItemIdsFromRawData(rawData: ReturnerRawData) {
  const characters = rawData.characters ?? [];
  const inventoryIds = characters.flatMap((character) => getInventoryItemIds(getCharacterInventory(character)));
  const equipmentIds = characters.flatMap((character) => getInventoryItemIds(character.equipment ?? []));
  const bankIds = getInventoryItemIds(rawData.bank ?? []);
  const materialIds = getInventoryItemIds(rawData.materials ?? []);

  return [...inventoryIds, ...equipmentIds, ...bankIds, ...materialIds].slice(0, 240);
}

async function buildCharacters(apiKey: string) {
  const names = await fetchCharacterNames(apiKey);
  const characters: Gw2Character[] = [];
  const warnings: string[] = [];

  for (const name of names) {
    const characterResult = await readOptional(() => fetchCharacter(apiKey, name), `Character data could not be loaded for ${name}.`);

    if (!characterResult.data) {
      if (characterResult.warning) {
        warnings.push(characterResult.warning);
      }
      continue;
    }

    const [inventoryResult, equipmentResult] = await Promise.all([
      readOptional(() => fetchCharacterInventory(apiKey, name), `Inventory permission is missing or inventory could not be loaded for ${name}.`),
      readOptional(() => fetchCharacterEquipment(apiKey, name), `Equipment could not be loaded for ${name}.`)
    ]);

    const inventory = inventoryResult.data;
    const equipment = equipmentResult.data;

    if (inventoryResult.warning && !inventory) {
      warnings.push(inventoryResult.warning);
    }

    if (equipmentResult.warning && !equipment) {
      warnings.push(equipmentResult.warning);
    }

    characters.push({
      ...characterResult.data,
      equipment: equipment ?? characterResult.data.equipment,
      bags:
        inventory && inventory.length > 0
          ? [
              {
                id: 0,
                size: Math.max(inventory.length, characterResult.data.bags?.reduce((total, bag) => total + bag.size, 0) ?? inventory.length),
                inventory
              }
            ]
          : characterResult.data.bags
    });
  }

  return {
    characters,
    warnings
  };
}

function buildMockRawData(): ReturnerRawData {
  return {
    tokenInfo: mockTokenInfo,
    account: mockAccount,
    characters: mockCharacters,
    bank: [
      { id: 19721, count: 18 },
      { id: 68620, count: 11 },
      { id: 24570, count: 4 },
      { id: 999999, count: 1 }
    ],
    materials: [
      { id: 46747, category: 5, count: 250 },
      { id: 49424, category: 5, count: 178 },
      { id: 19721, category: 5, count: 32 }
    ],
    wallet: [
      { id: 1, value: 123456 },
      { id: 2, value: 42 }
    ],
    achievements: [
      { id: 1, done: true, current: 1, max: 1 },
      { id: 2, done: false, current: 3, max: 10 }
    ],
    itemDetails: mockItems
  };
}

function buildDashboardStateFromRawData(
  rawData: ReturnerRawData,
  profile: ReturnerProfile,
  playtime: PlaytimeOption,
  mockMode: boolean,
  extraWarnings: string[] = []
): DashboardState {
  const accountSnapshot = buildGw2AccountSnapshot(rawData);
  const inventoryDecoder = buildInventoryDecoderReport(rawData, accountSnapshot);
  const returnerReport = analyzeReturnerAccount(accountSnapshot, {
    profile,
    availablePlaytime: playtime
  });
  const inventoryPreview = inventoryDecoder.items
    .slice(0, 8)
    .map((item) => ({
      id: item.itemId,
      count: item.quantity,
      details: accountSnapshot.itemDetailsById[item.itemId]
    }));

  const fallbackAccount = mockMode ? mockAccount : emptyAccount;
  const legacyState = createDashboardState({
    tokenInfo: rawData.tokenInfo,
    account: rawData.account ?? fallbackAccount,
    characters: rawData.characters ?? [],
    inventoryPreview,
    inventoryDecoder,
    profile,
    playtime,
    mockMode
  });

  return {
    ...legacyState,
    accountSnapshot: {
      ...accountSnapshot,
      missingPermissionWarnings: Array.from(new Set([...accountSnapshot.missingPermissionWarnings, ...extraWarnings]))
    },
    returnerReport,
    dismissedConcerns: returnerReport.doNotWorryAboutYet,
    updatedAt: new Date().toISOString()
  };
}

export async function buildDashboardData(input: DashboardBuildInput): Promise<DashboardState> {
  const apiKey = input.apiKey?.trim() ?? "";

  if (input.forceMock || !apiKey) {
    return buildDashboardStateFromRawData(buildMockRawData(), input.profile, input.playtime, true);
  }

  const validation = input.tokenInfo
    ? {
        valid: true,
        tokenInfo: input.tokenInfo
      }
    : await validateApiKey(apiKey);

  if (!validation.valid || !validation.tokenInfo) {
    throw new Error(validation.error ?? "That Guild Wars 2 API key could not be validated.");
  }

  const [accountResult, characterResult, bankResult, materialResult, walletResult, achievementResult] = await Promise.all([
    readOptional<Gw2Account>(() => fetchAccount(apiKey), "Account permission is missing or account data could not be loaded."),
    readOptional<{ characters: Gw2Character[]; warnings: string[] }>(() => buildCharacters(apiKey), "Character permission is missing or characters could not be loaded."),
    readOptional<Gw2BankSlot[]>(() => fetchAccountBank(apiKey), "Bank data could not be loaded. Inventory permission may be missing."),
    readOptional<Gw2MaterialSlot[]>(() => fetchAccountMaterials(apiKey), "Material storage could not be loaded. Inventories permission may be missing."),
    readOptional<Gw2WalletEntry[]>(() => fetchAccountWallet(apiKey), "Wallet data could not be loaded. Wallet permission may be missing."),
    readOptional<Gw2AchievementProgress[]>(() => fetchAccountAchievements(apiKey), "Achievement progress could not be loaded. Progression permission may be missing.")
  ]);

  const warnings = [
    accountResult.warning,
    characterResult.warning,
    bankResult.warning,
    materialResult.warning,
    walletResult.warning,
    achievementResult.warning,
    ...(characterResult.data?.warnings ?? [])
  ].filter((warning): warning is string => Boolean(warning));
  const rawDataWithoutItems: ReturnerRawData = {
    tokenInfo: validation.tokenInfo,
    account: accountResult.data,
    characters: characterResult.data?.characters ?? [],
    bank: bankResult.data,
    materials: materialResult.data,
    wallet: walletResult.data,
    achievements: achievementResult.data
  };
  const itemIds = getItemIdsFromRawData(rawDataWithoutItems);
  const itemDetailsResult = await readOptional<Gw2ItemDetails[]>(
    () => fetchItemDetails(itemIds),
    "Item details could not be resolved. Inventory decoding may be limited."
  );

  if (itemDetailsResult.warning) {
    warnings.push(itemDetailsResult.warning);
  }

  return buildDashboardStateFromRawData(
    {
      ...rawDataWithoutItems,
      itemDetails: itemDetailsResult.data ?? []
    },
    input.profile,
    input.playtime,
    false,
    warnings
  );
}
