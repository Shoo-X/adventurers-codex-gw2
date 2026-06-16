export type Gw2TokenInfo = {
  id: string;
  name?: string;
  permissions: string[];
  type?: "APIKey" | "Subtoken";
  expires_at?: string | null;
  issued_at?: string | null;
  urls?: string[];
};

export type Gw2Account = {
  id: string;
  name: string;
  age: number;
  world: number;
  guilds: string[];
  created: string;
  access: string[];
  commander: boolean;
  fractal_level: number;
  daily_ap: number;
  monthly_ap: number;
  wvw_rank: number;
};

export type Gw2InventorySlot = {
  id?: number;
  count: number;
  binding?: "Account" | "Character";
  bound_to?: string;
  charges?: number;
  skin?: number;
  upgrades?: number[];
};

export type Gw2InventoryBag = {
  id: number;
  size: number;
  inventory: Array<Gw2InventorySlot | null>;
};

export type Gw2EquipmentItem = {
  id: number;
  slot: string;
  binding?: "Account" | "Character";
  bound_to?: string;
  location?: string;
  tabs?: number[];
  charges?: number;
  skin?: number;
  dyes?: number[];
  upgrades?: number[];
  infusions?: number[];
  stats?: {
    id: number;
    attributes?: Record<string, number>;
  };
};

export type Gw2Character = {
  name: string;
  race: string;
  gender: string;
  profession: string;
  level: number;
  guild?: string | null;
  age: number;
  created: string;
  deaths: number;
  crafting: Array<{
    discipline: string;
    rating: number;
    active: boolean;
  }>;
  equipment?: Gw2EquipmentItem[];
  equipmentTabs?: number;
  buildTabs?: number;
  bags?: Gw2InventoryBag[];
};

export type Gw2BankSlot = {
  id?: number;
  count: number;
  binding?: "Account" | "Character";
  bound_to?: string;
  charges?: number;
  skin?: number;
  upgrades?: number[];
};

export type Gw2MaterialSlot = {
  id: number;
  category: number;
  count: number;
  binding?: "Account";
};

export type Gw2WalletEntry = {
  id: number;
  value: number;
};

export type Gw2AchievementProgress = {
  id: number;
  current?: number;
  max?: number;
  done: boolean;
  bits?: number[];
  repeated?: number;
  unlocked?: boolean;
};

export type Gw2ItemDetails = {
  id: number;
  name: string;
  description?: string;
  type: string;
  rarity: "Junk" | "Basic" | "Fine" | "Masterwork" | "Rare" | "Exotic" | "Ascended" | "Legendary";
  level: number;
  vendor_value: number;
  icon?: string;
  flags: string[];
  game_types: string[];
  restrictions: string[];
  details?: Record<string, unknown>;
};

export type Gw2ApiValidationResult = {
  valid: boolean;
  tokenInfo?: Gw2TokenInfo;
  error?: string;
};

export type Gw2ApiTokenInfo = Gw2TokenInfo;
export type Gw2InventoryItem = Gw2InventorySlot & { id: number };
