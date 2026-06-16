import { mockAccount, mockCharacters, mockItems, mockTokenInfo } from "@/data/mock/gw2";
import { Gw2ApiError, toFriendlyGw2Error } from "@/lib/gw2/errors";
import type {
  Gw2Account,
  Gw2AchievementProgress,
  Gw2ApiValidationResult,
  Gw2BankSlot,
  Gw2Character,
  Gw2EquipmentItem,
  Gw2InventorySlot,
  Gw2ItemDetails,
  Gw2MaterialSlot,
  Gw2TokenInfo,
  Gw2WalletEntry
} from "@/lib/gw2/types";

const GW2_API_BASE_URL = "https://api.guildwars2.com";
const ITEM_DETAIL_BATCH_SIZE = 200;

type Gw2CharacterInventoryResponse = {
  bags?: Array<{
    id: number;
    size: number;
    inventory: Array<Gw2InventorySlot | null>;
  }>;
};

type Gw2CharacterEquipmentResponse = {
  equipment?: Gw2EquipmentItem[];
};

export function maskApiKey(apiKey: string): string {
  const trimmedKey = apiKey.trim();

  if (!trimmedKey) {
    return "";
  }

  if (trimmedKey.length <= 8) {
    return "****";
  }

  return `${trimmedKey.slice(0, 4)}...${trimmedKey.slice(-4)}`;
}

function normalizePath(path: string) {
  if (path.startsWith("http")) {
    return path;
  }

  return `${GW2_API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function normalizeProxyPath(path: string) {
  if (path.startsWith("http")) {
    throw new Gw2ApiError("That Guild Wars 2 API request path is not allowed.", "unknown", 400);
  }

  return path.startsWith("/") ? path : `/${path}`;
}

function buildGw2ApiError(status: number) {
  if (status === 401) {
    return new Gw2ApiError("That API key was not accepted. Check that it was copied correctly, or continue in mock mode.", "unauthorized", status);
  }

  if (status === 403) {
    return new Gw2ApiError("That API key does not have permission for this Guild Wars 2 API data.", "forbidden", status);
  }

  if (status === 404) {
    return new Gw2ApiError("That Guild Wars 2 API resource could not be found.", "not-found", status);
  }

  if (status === 429) {
    return new Gw2ApiError("The Guild Wars 2 API is rate limiting requests. Wait a moment and try again.", "rate-limited", status);
  }

  if (status >= 500) {
    return new Gw2ApiError("The Guild Wars 2 API looks unavailable right now. You can try again or continue in mock mode.", "unavailable", status);
  }

  return new Gw2ApiError("Guild Wars 2 API data could not be loaded right now.", "unknown", status);
}

async function fetchThroughAppRoute<T>(path: string, apiKey?: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch("/api/gw2", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        path: normalizeProxyPath(path),
        apiKey: apiKey?.trim() || undefined
      }),
      cache: "no-store"
    });
  } catch {
    throw new Gw2ApiError("The app could not reach its Guild Wars 2 API bridge. Check your connection or continue in mock mode.", "network");
  }

  if (!response.ok) {
    throw buildGw2ApiError(response.status);
  }

  return response.json() as Promise<T>;
}

export async function gw2Fetch<T>(path: string, apiKey?: string): Promise<T> {
  const trimmedKey = apiKey?.trim();

  if (typeof window !== "undefined") {
    return fetchThroughAppRoute<T>(path, trimmedKey);
  }

  const headers: HeadersInit = trimmedKey
    ? {
        Authorization: `Bearer ${trimmedKey}`
      }
    : {};

  let response: Response;

  try {
    response = await fetch(normalizePath(path), {
      headers,
      cache: "no-store"
    });
  } catch {
    throw new Gw2ApiError("Guild Wars 2 API data could not be loaded. Check your connection or continue in mock mode.", "network");
  }

  if (!response.ok) {
    throw buildGw2ApiError(response.status);
  }

  return response.json() as Promise<T>;
}

export async function validateApiKey(apiKey: string): Promise<Gw2ApiValidationResult> {
  const trimmedKey = apiKey.trim();

  if (!trimmedKey) {
    return {
      valid: true,
      tokenInfo: mockTokenInfo
    };
  }

  try {
    const tokenInfo = await gw2Fetch<Gw2TokenInfo>("/v2/tokeninfo?v=latest", trimmedKey);

    return {
      valid: true,
      tokenInfo
    };
  } catch (error) {
    return {
      valid: false,
      error: toFriendlyGw2Error(error)
    };
  }
}

export async function fetchAccount(apiKey: string): Promise<Gw2Account> {
  if (!apiKey.trim()) {
    return mockAccount;
  }

  return gw2Fetch<Gw2Account>("/v2/account?v=latest", apiKey);
}

export async function fetchCharacterNames(apiKey: string): Promise<string[]> {
  if (!apiKey.trim()) {
    return mockCharacters.map((character) => character.name);
  }

  return gw2Fetch<string[]>("/v2/characters?v=latest", apiKey);
}

export async function fetchCharacter(apiKey: string, characterName: string): Promise<Gw2Character> {
  if (!apiKey.trim()) {
    const character = mockCharacters.find((item) => item.name === characterName) ?? mockCharacters[0];

    if (!character) {
      throw new Gw2ApiError("No mock character is available.", "not-found", 404);
    }

    return character;
  }

  return gw2Fetch<Gw2Character>(`/v2/characters/${encodeURIComponent(characterName)}?v=latest`, apiKey);
}

export async function fetchCharacters(apiKey: string): Promise<Gw2Character[]> {
  if (!apiKey.trim()) {
    return mockCharacters;
  }

  const names = await fetchCharacterNames(apiKey);

  return Promise.all(names.map((name) => fetchCharacter(apiKey, name)));
}

export async function fetchCharacterInventory(apiKey: string, characterName: string): Promise<Gw2InventorySlot[]> {
  if (!apiKey.trim()) {
    return mockCharacters[0]?.bags?.flatMap((bag) => bag.inventory.filter(Boolean) as Gw2InventorySlot[]) ?? [];
  }

  const response = await gw2Fetch<Gw2CharacterInventoryResponse>(
    `/v2/characters/${encodeURIComponent(characterName)}/inventory?v=latest`,
    apiKey
  );

  return response.bags?.flatMap((bag) => bag.inventory.filter(Boolean) as Gw2InventorySlot[]) ?? [];
}

export async function fetchCharacterEquipment(apiKey: string, characterName: string): Promise<Gw2EquipmentItem[]> {
  if (!apiKey.trim()) {
    return mockCharacters.find((character) => character.name === characterName)?.equipment ?? [];
  }

  const response = await gw2Fetch<Gw2CharacterEquipmentResponse>(
    `/v2/characters/${encodeURIComponent(characterName)}/equipment?v=latest`,
    apiKey
  );

  return response.equipment ?? [];
}

export async function fetchAccountBank(apiKey: string): Promise<Gw2BankSlot[]> {
  if (!apiKey.trim()) {
    return [];
  }

  const bank = await gw2Fetch<Array<Gw2BankSlot | null>>("/v2/account/bank?v=latest", apiKey);
  return bank.filter(Boolean) as Gw2BankSlot[];
}

export async function fetchAccountMaterials(apiKey: string): Promise<Gw2MaterialSlot[]> {
  if (!apiKey.trim()) {
    return [];
  }

  return gw2Fetch<Gw2MaterialSlot[]>("/v2/account/materials?v=latest", apiKey);
}

export async function fetchAccountWallet(apiKey: string): Promise<Gw2WalletEntry[]> {
  if (!apiKey.trim()) {
    return [];
  }

  return gw2Fetch<Gw2WalletEntry[]>("/v2/account/wallet?v=latest", apiKey);
}

export async function fetchAccountAchievements(apiKey: string): Promise<Gw2AchievementProgress[]> {
  if (!apiKey.trim()) {
    return [];
  }

  return gw2Fetch<Gw2AchievementProgress[]>("/v2/account/achievements?v=latest", apiKey);
}

function getUniqueItemIds(itemIds: Array<number | null | undefined>) {
  return Array.from(
    new Set(
      itemIds.filter((itemId): itemId is number => typeof itemId === "number" && Number.isFinite(itemId) && itemId > 0)
    )
  );
}

function chunkItemIds(itemIds: number[]) {
  const chunks: number[][] = [];

  for (let index = 0; index < itemIds.length; index += ITEM_DETAIL_BATCH_SIZE) {
    chunks.push(itemIds.slice(index, index + ITEM_DETAIL_BATCH_SIZE));
  }

  return chunks;
}

export async function fetchItemDetails(itemIds: number[]): Promise<Gw2ItemDetails[]> {
  const uniqueIds = getUniqueItemIds(itemIds);

  if (uniqueIds.length === 0) {
    return [];
  }

  const chunks = chunkItemIds(uniqueIds);

  try {
    const detailGroups = await Promise.all(
      chunks.map((chunk) => gw2Fetch<Gw2ItemDetails[]>(`/v2/items?ids=${chunk.join(",")}&v=latest`))
    );

    return detailGroups.flat();
  } catch {
    return mockItems.filter((item) => uniqueIds.includes(item.id));
  }
}
