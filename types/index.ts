export type Gw2ApiTokenInfo = {
  id: string;
  name: string;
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
  equipmentTabs?: number;
  buildTabs?: number;
  bags?: Array<{
    id: number;
    size: number;
    inventory: Gw2InventoryItem[];
  }>;
};

export type Gw2InventoryItem = {
  id: number;
  count: number;
  binding?: "Account" | "Character";
  bound_to?: string;
  charges?: number;
  skin?: number;
  upgrades?: number[];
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
};

export type ReturnerProfile =
  | "years-away"
  | "basics-lost"
  | "efficient-progression"
  | "casual-exploration"
  | "endgame-preparation";

export type PlaytimeOption = "30" | "60" | "90" | "120" | "weekend";

export type ReturnerPriority = {
  id: string;
  title: string;
  why: string;
  effort: "Low" | "Medium" | "High";
  category: "Account" | "Characters" | "Inventory" | "Progression" | "Comfort";
  confidence: number;
};

export type SessionPlan = {
  playtime: PlaytimeOption;
  title: string;
  summary: string;
  steps: Array<{
    id: string;
    minutes: number;
    title: string;
    detail: string;
  }>;
  checklist: Array<{
    id: string;
    label: string;
    complete: boolean;
  }>;
};

export type DashboardState = {
  tokenInfo?: Gw2ApiTokenInfo;
  account: Gw2Account;
  characters: Gw2Character[];
  inventoryPreview: Array<Gw2InventoryItem & { details?: Gw2ItemDetails }>;
  profile: ReturnerProfile;
  playtime: PlaytimeOption;
  priorities: ReturnerPriority[];
  sessionPlan: SessionPlan;
  dismissedConcerns: string[];
  updatedAt: string;
  mockMode: boolean;
};
