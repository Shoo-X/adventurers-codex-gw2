import type {
  Gw2Account,
  Gw2AchievementProgress,
  Gw2BankSlot,
  Gw2Character,
  Gw2ItemDetails,
  Gw2MaterialSlot,
  Gw2TokenInfo,
  Gw2WalletEntry,
  PlaytimeOption,
  ReturnerProfile
} from "@/types";

export type InventoryDecisionCategory =
  | "High caution / do not delete casually"
  | "Review before deleting"
  | "Likely useful"
  | "Gear and equipment"
  | "Consumables"
  | "Crafting materials"
  | "Currency-like items"
  | "Collection or achievement-related"
  | "Junk / low concern"
  | "Unknown";

export type InventoryConfidence = "Low" | "Medium" | "High";

export type InventorySourceType = "Character inventory" | "Bank" | "Material storage" | "Equipped gear";

export type InventoryItemSource = {
  sourceType: InventorySourceType;
  name: string;
  quantity: number;
};

export type DecodedInventoryItem = {
  id: string;
  itemId: number;
  itemName: string;
  quantity: number;
  rarity?: Gw2ItemDetails["rarity"];
  type?: string;
  level?: number;
  icon?: string;
  category: InventoryDecisionCategory;
  confidence: InventoryConfidence;
  reason: string;
  highCaution: boolean;
  flags: string[];
  sources: InventoryItemSource[];
  description?: string;
};

export type InventoryDecoderSummary = {
  totalItemsAnalyzed: number;
  uniqueItems: number;
  highCautionItems: number;
  unknownItems: number;
  inventoryPressureScore: number;
};

export type InventoryStartHereItem = {
  id: string;
  title: string;
  reason: string;
};

export type InventoryDecoderReport = {
  summary: InventoryDecoderSummary;
  items: DecodedInventoryItem[];
  categories: Array<{
    category: InventoryDecisionCategory;
    count: number;
    quantity: number;
    reason: string;
  }>;
  startHere: InventoryStartHereItem[];
};

export type ReturnerRawData = {
  tokenInfo?: Gw2TokenInfo;
  account?: Gw2Account;
  characters?: Gw2Character[];
  bank?: Array<Gw2BankSlot | null>;
  materials?: Gw2MaterialSlot[];
  wallet?: Gw2WalletEntry[];
  achievements?: Gw2AchievementProgress[];
  itemDetails?: Gw2ItemDetails[];
};

export type NormalizedCharacterSummary = {
  name: string;
  race: string;
  profession: string;
  level: number;
  age: number;
  deaths: number;
  created?: string;
  craftingDisciplines: string[];
  inventorySlots: number;
  usedInventorySlots: number;
  inventoryPressureScore: number;
  equipmentItemCount: number;
};

export type MaterialSummary = {
  stackCount: number;
  totalCount: number;
  topMaterials: Array<{
    id: number;
    count: number;
    name?: string;
  }>;
};

export type WalletSummary = {
  entryCount: number;
  totalValue: number;
  topCurrencies: Array<{
    id: number;
    value: number;
  }>;
};

export type AchievementSummary = {
  totalTracked: number;
  completed: number;
  inProgress: number;
  completionPercent: number;
};

export type InventoryInsight = {
  id: string;
  itemId?: number;
  itemName?: string;
  category: InventoryDecisionCategory;
  title: string;
  reason: string;
  confidence: InventoryConfidence;
  riskLevel: "Low" | "Medium" | "High";
};

export type CharacterRecommendation = {
  characterName: string;
  tags: Array<
    | "likely main candidate"
    | "good character to relearn on"
    | "low-risk practice character"
    | "max-level character"
    | "inventory-cluttered character"
  >;
  suggestedNextAction: string;
  confidence: "Low" | "Medium" | "High";
};

export type Gw2AccountSnapshot = {
  accountName?: string;
  world?: number | string;
  created?: string;
  access: string[];
  characters: NormalizedCharacterSummary[];
  highestLevelCharacter?: NormalizedCharacterSummary;
  likelyMainCandidates: NormalizedCharacterSummary[];
  totalInventorySlots: number;
  usedInventorySlots: number;
  inventoryPressureScore: number;
  bankItemCount: number;
  materialSummary: MaterialSummary;
  walletSummary: WalletSummary;
  achievementSummary: AchievementSummary;
  missingPermissionWarnings: string[];
  itemDetailsById: Record<number, Gw2ItemDetails>;
};

export type ReturnerUserPreferences = {
  profile?: ReturnerProfile;
  availablePlaytime?: PlaytimeOption;
  preferredPace?: "casual" | "balanced" | "efficient";
};

export type ReturnerAvailableTime = PlaytimeOption | 30 | 60 | 90 | 120 | "weekend";

export type ReturnerPriorityAnalysis = {
  id: string;
  title: string;
  reason: string;
  category: "Account" | "Characters" | "Inventory" | "Currency" | "Progression" | "Comfort";
  effort: "Low" | "Medium" | "High";
  confidence: "Low" | "Medium" | "High";
};

export type SessionPlanTask = {
  id: string;
  timeBlock: string;
  taskTitle: string;
  reason: string;
  confidence: "Low" | "Medium" | "High";
  warning?: string;
};

export type GeneratedSessionPlan = {
  availableMinutes: PlaytimeOption;
  title: string;
  summary: string;
  tasks: SessionPlanTask[];
};

export type ReturnerReport = {
  friendlySummary: string;
  accountHealthScore: number;
  overwhelmScore: number;
  topPriorities: ReturnerPriorityAnalysis[];
  characterRecommendations: CharacterRecommendation[];
  inventoryInsights: InventoryInsight[];
  currencyInsights: ReturnerPriorityAnalysis[];
  progressionInsights: ReturnerPriorityAnalysis[];
  doNotWorryAboutYet: string[];
  suggestedFirstSessionPlan: GeneratedSessionPlan;
  sevenDayReturnPlan: SessionPlanTask[];
};
