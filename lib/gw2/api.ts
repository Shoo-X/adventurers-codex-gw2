import { mockAccount, mockCharacters, mockDashboardState, mockItems, mockTokenInfo } from "@/data/mock/gw2";
import type {
  DashboardState,
  Gw2Account,
  Gw2ApiTokenInfo,
  Gw2Character,
  Gw2InventoryItem,
  Gw2ItemDetails
} from "@/types";

const GW2_API_BASE_URL = "https://api.guildwars2.com/v2";

type ApiValidationResult = {
  valid: boolean;
  tokenInfo?: Gw2ApiTokenInfo;
  error?: string;
};

async function gw2Fetch<T>(path: string, apiKey?: string): Promise<T> {
  const headers: HeadersInit = apiKey
    ? {
        Authorization: `Bearer ${apiKey}`
      }
    : {};

  const response = await fetch(`${GW2_API_BASE_URL}${path}`, {
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Guild Wars 2 API request failed with status ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

export async function validateApiKey(apiKey: string): Promise<ApiValidationResult> {
  const trimmedKey = apiKey.trim();

  if (!trimmedKey) {
    return {
      valid: true,
      tokenInfo: mockTokenInfo
    };
  }

  try {
    const tokenInfo = await gw2Fetch<Gw2ApiTokenInfo>("/tokeninfo?v=latest", trimmedKey);

    return {
      valid: true,
      tokenInfo
    };
  } catch {
    return {
      valid: false,
      error: "That key could not be validated. Check the permissions and try again, or continue in mock mode."
    };
  }
}

export async function fetchAccount(apiKey: string): Promise<Gw2Account> {
  if (!apiKey.trim()) {
    return mockAccount;
  }

  return gw2Fetch<Gw2Account>("/account?v=latest", apiKey);
}

export async function fetchCharacters(apiKey: string): Promise<Gw2Character[]> {
  if (!apiKey.trim()) {
    return mockCharacters;
  }

  const names = await gw2Fetch<string[]>("/characters?v=latest", apiKey);
  const encodedNames = names.map((name) => encodeURIComponent(name)).join(",");

  if (!encodedNames) {
    return [];
  }

  return gw2Fetch<Gw2Character[]>(`/characters?ids=${encodedNames}&v=latest`, apiKey);
}

export async function fetchCharacterInventory(apiKey: string, characterName: string): Promise<Gw2InventoryItem[]> {
  if (!apiKey.trim()) {
    return mockCharacters[0]?.bags?.flatMap((bag) => bag.inventory) ?? [];
  }

  const character = await gw2Fetch<Gw2Character>(
    `/characters/${encodeURIComponent(characterName)}?v=latest`,
    apiKey
  );

  return character.bags?.flatMap((bag) => bag.inventory.filter(Boolean)) ?? [];
}

export async function fetchItemDetails(itemIds: number[]): Promise<Gw2ItemDetails[]> {
  const uniqueIds = Array.from(new Set(itemIds)).filter(Boolean);

  if (uniqueIds.length === 0) {
    return [];
  }

  try {
    return await gw2Fetch<Gw2ItemDetails[]>(`/items?ids=${uniqueIds.join(",")}&v=latest`);
  } catch {
    return mockItems.filter((item) => uniqueIds.includes(item.id));
  }
}

export function buildMockAccountSnapshot(): DashboardState {
  return {
    ...mockDashboardState,
    updatedAt: new Date().toISOString()
  };
}
