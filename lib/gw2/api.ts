import { mockDashboardState } from "@/data/mock/gw2";
export {
  fetchAccount,
  fetchAccountAchievements,
  fetchAccountBank,
  fetchAccountMaterials,
  fetchAccountWallet,
  fetchCharacter,
  fetchCharacterEquipment,
  fetchCharacterInventory,
  fetchCharacterNames,
  fetchCharacters,
  fetchItemDetails,
  gw2Fetch,
  maskApiKey,
  validateApiKey
} from "@/lib/gw2/client";
import type { DashboardState } from "@/types";

export function buildMockAccountSnapshot(): DashboardState {
  return {
    ...mockDashboardState,
    updatedAt: new Date().toISOString()
  };
}
