import type {
  DashboardState,
  Gw2Account,
  Gw2ApiTokenInfo,
  Gw2Character,
  Gw2InventoryItem,
  Gw2ItemDetails
} from "@/types";

export const mockTokenInfo: Gw2ApiTokenInfo = {
  id: "mock-token",
  name: "Returner Mode Mock Key",
  type: "APIKey",
  permissions: ["account", "characters", "inventories", "progression", "wallet", "unlocks"]
};

export const mockAccount: Gw2Account = {
  id: "mock-account",
  name: "Returning Hero.4821",
  age: 18432720,
  world: 1008,
  guilds: ["A1B2C3D4-E5F6-7890-1234-567890ABCDEF"],
  created: "2012-08-25T19:14:00Z",
  access: ["GuildWars2", "HeartOfThorns", "PathOfFire", "EndOfDragons"],
  commander: true,
  fractal_level: 37,
  daily_ap: 14632,
  monthly_ap: 0,
  wvw_rank: 214
};

export const mockItems: Gw2ItemDetails[] = [
  {
    id: 46747,
    name: "Pile of Bloodstone Dust",
    description: "A common ascended crafting material. Keep some, refine excess later.",
    type: "CraftingMaterial",
    rarity: "Rare",
    level: 0,
    vendor_value: 0,
    flags: ["AccountBound"],
    game_types: ["Activity", "Dungeon", "Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 49424,
    name: "Dragonite Ore",
    description: "Used in ascended crafting and time-gated refinement.",
    type: "CraftingMaterial",
    rarity: "Rare",
    level: 0,
    vendor_value: 0,
    flags: ["AccountBound"],
    game_types: ["Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 19721,
    name: "Glob of Ectoplasm",
    description: "High-utility crafting material. Usually worth keeping.",
    type: "CraftingMaterial",
    rarity: "Rare",
    level: 0,
    vendor_value: 256,
    flags: [],
    game_types: ["Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 68620,
    name: "Unidentified Gear",
    description: "Open or process in batches. Do not panic-sell your whole stack.",
    type: "Container",
    rarity: "Fine",
    level: 0,
    vendor_value: 0,
    flags: [],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 24570,
    name: "Shiny Bauble",
    description: "Vendor trophy from older content. Low concern, but review before clearing a stack.",
    type: "Trophy",
    rarity: "Junk",
    level: 0,
    vendor_value: 30,
    flags: [],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 30684,
    name: "Bowl of Sweet and Spicy Butternut Squash Soup",
    description: "Food consumable that gives temporary combat bonuses.",
    type: "Consumable",
    rarity: "Fine",
    level: 80,
    vendor_value: 33,
    flags: [],
    game_types: ["Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 79469,
    name: "Caladbolg Orchida",
    description: "Ascended weapon tied to a collection and character progression.",
    type: "Weapon",
    rarity: "Ascended",
    level: 80,
    vendor_value: 0,
    flags: ["AccountBound", "NoSell", "Unique"],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 36175,
    name: "Mini Queen Jennah",
    description: "Double-click to add this miniature to your account wardrobe.",
    type: "MiniPet",
    rarity: "Exotic",
    level: 0,
    vendor_value: 0,
    flags: ["AccountBindOnUse"],
    game_types: ["Pve"],
    restrictions: []
  }
];

const sharedInventory: Gw2InventoryItem[] = [
  { id: 46747, count: 250, binding: "Account" },
  { id: 49424, count: 178, binding: "Account" },
  { id: 19721, count: 42 },
  { id: 68620, count: 87 },
  { id: 24570, count: 12 },
  { id: 30684, count: 5 },
  { id: 79469, count: 1, binding: "Account" },
  { id: 999999, count: 1 }
];

export const mockCharacters: Gw2Character[] = [
  {
    name: "Ari Thornledger",
    race: "Human",
    gender: "Female",
    profession: "Guardian",
    level: 80,
    guild: null,
    age: 6421200,
    created: "2013-04-12T02:31:00Z",
    deaths: 214,
    crafting: [
      { discipline: "Armorsmith", rating: 424, active: true },
      { discipline: "Chef", rating: 318, active: true }
    ],
    equipmentTabs: 2,
    buildTabs: 3,
    bags: [
      { id: 8932, size: 20, inventory: sharedInventory },
      { id: 8933, size: 18, inventory: [null, { id: 36175, count: 1 }, { id: 19721, count: 9 }] }
    ]
  },
  {
    name: "Kestrel Gearwake",
    race: "Asura",
    gender: "Male",
    profession: "Engineer",
    level: 80,
    guild: null,
    age: 3924400,
    created: "2015-09-07T16:48:00Z",
    deaths: 121,
    crafting: [
      { discipline: "Weaponsmith", rating: 500, active: true },
      { discipline: "Jeweler", rating: 400, active: false }
    ],
    equipmentTabs: 2,
    buildTabs: 2,
    bags: [{ id: 8932, size: 20, inventory: sharedInventory.slice(0, 6) }],
    equipment: [{ id: 79469, slot: "WeaponA1", binding: "Account", location: "Equipped" }]
  },
  {
    name: "Mira Dawnmender",
    race: "Sylvari",
    gender: "Female",
    profession: "Ranger",
    level: 72,
    guild: null,
    age: 1224000,
    created: "2019-01-22T21:09:00Z",
    deaths: 43,
    crafting: [{ discipline: "Artificer", rating: 278, active: true }],
    equipmentTabs: 1,
    buildTabs: 1,
    bags: [{ id: 8932, size: 18, inventory: sharedInventory.slice(1, 8) }]
  }
];

export const mockInventoryPreview = sharedInventory.map((item) => ({
  ...item,
  details: mockItems.find((details) => details.id === item.id)
}));

export const mockDashboardState: DashboardState = {
  tokenInfo: mockTokenInfo,
  account: mockAccount,
  characters: mockCharacters,
  inventoryPreview: mockInventoryPreview,
  profile: "years-away",
  playtime: "60",
  priorities: [],
  sessionPlan: {
    playtime: "60",
    title: "",
    summary: "",
    steps: [],
    checklist: []
  },
  dismissedConcerns: [
    "Legendary crafting",
    "Perfect builds",
    "Optimizing every currency",
    "Clearing all old story chapters"
  ],
  updatedAt: new Date().toISOString(),
  mockMode: true
};
