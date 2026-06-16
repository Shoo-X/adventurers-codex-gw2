export type {
  Gw2Account,
  Gw2AchievementProgress,
  Gw2ApiTokenInfo,
  Gw2BankSlot,
  Gw2Character,
  Gw2EquipmentItem,
  Gw2InventoryBag,
  Gw2InventoryItem,
  Gw2InventorySlot,
  Gw2ItemDetails,
  Gw2MaterialSlot,
  Gw2TokenInfo,
  Gw2WalletEntry
} from "@/lib/gw2/types";
export type {
  AchievementSummary,
  CharacterRecommendation,
  DecodedInventoryItem,
  GeneratedSessionPlan,
  Gw2AccountSnapshot,
  InventoryConfidence,
  InventoryDecisionCategory,
  InventoryDecoderReport,
  InventoryDecoderSummary,
  InventoryInsight,
  InventoryItemSource,
  InventorySourceType,
  InventoryStartHereItem,
  MaterialSummary,
  NormalizedCharacterSummary,
  ReturnerAvailableTime,
  ReturnerPriorityAnalysis,
  ReturnerRawData,
  ReturnerReport,
  ReturnerUserPreferences,
  SessionPlanTask,
  WalletSummary
} from "@/types/returner";

import type { Gw2Account, Gw2ApiTokenInfo, Gw2Character, Gw2InventoryItem, Gw2ItemDetails } from "@/lib/gw2/types";
import type { Gw2AccountSnapshot, InventoryDecoderReport, ReturnerReport } from "@/types/returner";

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
  inventoryDecoder?: InventoryDecoderReport;
  accountSnapshot?: Gw2AccountSnapshot;
  returnerReport?: ReturnerReport;
  profile: ReturnerProfile;
  playtime: PlaytimeOption;
  priorities: ReturnerPriority[];
  sessionPlan: SessionPlan;
  dismissedConcerns: string[];
  updatedAt: string;
  mockMode: boolean;
};

export type DashboardNotes = {
  sessionReflection: string;
  thingsIForgot: string;
  thingsToLookUp: string;
  goalsForNextSession: string;
};
