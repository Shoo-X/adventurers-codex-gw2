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
    name: "Thermocatalytic Reagent",
    description: "Used in the crafting of ascended items. Can be purchased from master craftsmen.",
    type: "CraftingMaterial",
    rarity: "Ascended",
    level: 0,
    vendor_value: 80,
    icon: "https://render.guildwars2.com/file/090DF0E7AFD6AD9A6C9FC31CCE510A05663D0A0E/631495.png",
    flags: ["NoSalvage"],
    game_types: ["Activity", "Dungeon", "Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 49424,
    name: "+1 Agony Infusion",
    description: "Double-click to apply to an unused infusion slot. Used by artificers to craft more powerful agony infusions.",
    type: "UpgradeComponent",
    rarity: "Ascended",
    level: 0,
    vendor_value: 330,
    icon: "https://render.guildwars2.com/file/C605E2EF280B5E4CF9A249E80AB3053843C5EBE3/511839.png",
    flags: ["NoSalvage", "NoSell"],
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
    icon: "https://render.guildwars2.com/file/18CE5D78317265000CF3C23ED76AB3CEE86BA60E/65941.png",
    flags: [],
    game_types: ["Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 68620,
    name: "Lucky Great Ram Lantern",
    description: "Back item from Lunar New Year rewards. Review carefully because it is exotic gear.",
    type: "Back",
    rarity: "Exotic",
    level: 80,
    vendor_value: 8888,
    icon: "https://render.guildwars2.com/file/2EF6A574CDA4670CF20D47460294754F0B21DD43/947642.png",
    flags: ["NoSalvage", "SoulBindOnUse"],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 24570,
    name: "Superior Sigil of Blood",
    description: "Double-click to apply to a weapon.",
    type: "UpgradeComponent",
    rarity: "Exotic",
    level: 60,
    vendor_value: 216,
    icon: "https://render.guildwars2.com/file/BFD4F5E6A8B95866BBA7CDC0E8920D0346337934/220681.png",
    flags: [],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 30684,
    name: "Frostfang",
    description: "Legendary weapon. Never treat this as ordinary cleanup.",
    type: "Weapon",
    rarity: "Legendary",
    level: 80,
    vendor_value: 100000,
    icon: "https://render.guildwars2.com/file/0F9C08DE12ADD1082A103DC6EF7401281B23985E/456009.png",
    flags: ["HideSuffix", "NoSalvage", "NoSell", "AccountBindOnUse", "DeleteWarning"],
    game_types: ["Pve", "Wvw"],
    restrictions: []
  },
  {
    id: 79469,
    name: "Petrified Wood",
    description: "Can be consumed for unbound magic or traded with Scholar Surra.",
    type: "Consumable",
    rarity: "Exotic",
    level: 0,
    vendor_value: 128,
    icon: "https://render.guildwars2.com/file/EC4BA02B3BFEE603551B53BBF5305679AE700776/1493259.png",
    flags: ["AccountBound", "NoSalvage", "BulkConsume", "AccountBindOnUse"],
    game_types: ["Pve"],
    restrictions: []
  },
  {
    id: 36175,
    name: "Zephyrite Color Swatch: Yellow",
    description: "Double-click to open and choose a nonexclusive dye from the yellow spectrum.",
    type: "Container",
    rarity: "Masterwork",
    level: 0,
    vendor_value: 0,
    icon: "https://render.guildwars2.com/file/5D5492D70E3C925B1A124D6CB7937C944C75330F/855401.png",
    flags: ["AccountBound", "NoMysticForge", "NoSalvage", "NoSell", "DeleteWarning", "AccountBindOnUse"],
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
