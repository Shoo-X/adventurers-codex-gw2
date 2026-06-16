"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, PackageCheck, Search, ShieldAlert } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { inventoryCategoryReasons } from "@/lib/returner/inventoryDecoder";
import { cn } from "@/lib/utils";
import type {
  DecodedInventoryItem,
  Gw2InventoryItem,
  Gw2ItemDetails,
  InventoryDecisionCategory,
  InventoryDecoderReport,
  InventoryInsight
} from "@/types";

type InventoryDecoderProps = {
  decoder?: InventoryDecoderReport;
  items?: Array<Gw2InventoryItem & { details?: Gw2ItemDetails }>;
  insights?: InventoryInsight[];
  compact?: boolean;
};

const inventoryCategories: InventoryDecisionCategory[] = [
  "High caution / do not delete casually",
  "Review before deleting",
  "Likely useful",
  "Gear and equipment",
  "Consumables",
  "Crafting materials",
  "Currency-like items",
  "Collection or achievement-related",
  "Junk / low concern",
  "Unknown"
];

const rarityOrder = ["Junk", "Basic", "Fine", "Masterwork", "Rare", "Exotic", "Ascended", "Legendary"];
const rarityStyles: Record<string, { border: string; text: string; bg: string }> = {
  Junk: { border: "border-stone-500/50", text: "text-stone-300", bg: "bg-stone-500/10" },
  Basic: { border: "border-parchment/20", text: "text-parchment/78", bg: "bg-parchment/8" },
  Fine: { border: "border-sky-400/50", text: "text-sky-300", bg: "bg-sky-400/10" },
  Masterwork: { border: "border-emerald-400/50", text: "text-emerald-300", bg: "bg-emerald-400/10" },
  Rare: { border: "border-amber-300/60", text: "text-amber-200", bg: "bg-amber-300/10" },
  Exotic: { border: "border-orange-400/65", text: "text-orange-300", bg: "bg-orange-400/10" },
  Ascended: { border: "border-pink-400/65", text: "text-pink-300", bg: "bg-pink-400/10" },
  Legendary: { border: "border-violet-300/70", text: "text-violet-200", bg: "bg-violet-400/12" }
};

function buildFallbackDecoder(items: Array<Gw2InventoryItem & { details?: Gw2ItemDetails }> = [], insights: InventoryInsight[] = []): InventoryDecoderReport {
  const decodedItems: DecodedInventoryItem[] = items.map((item) => {
    const insight = insights.find((candidate) => candidate.itemId === item.id);

    return {
      id: `fallback-${item.id}`,
      itemId: item.id,
      itemName: item.details?.name ?? `Item ${item.id}`,
      quantity: item.count,
      rarity: item.details?.rarity,
      type: item.details?.type,
      level: item.details?.level,
      icon: item.details?.icon,
      category: insight?.category ?? "Review before deleting",
      confidence: insight?.confidence ?? "Low",
      reason: insight?.reason ?? "Item details are limited, so Adventurer's Codex recommends review, not deletion.",
      highCaution: insight?.category !== "Junk / low concern",
      flags: item.details?.flags ?? [],
      sources: [{ sourceType: "Character inventory", name: "Inventory preview", quantity: item.count }],
      description: item.details?.description
    };
  });

  return {
    summary: {
      totalItemsAnalyzed: decodedItems.reduce((total, item) => total + item.quantity, 0),
      uniqueItems: decodedItems.length,
      highCautionItems: decodedItems.filter((item) => item.highCaution).length,
      unknownItems: decodedItems.filter((item) => item.category === "Unknown").length,
      inventoryPressureScore: 0
    },
    items: decodedItems,
    categories: inventoryCategories.map((category) => {
      const categoryItems = decodedItems.filter((item) => item.category === category);
      return {
        category,
        count: categoryItems.length,
        quantity: categoryItems.reduce((total, item) => total + item.quantity, 0),
        reason: inventoryCategoryReasons[category]
      };
    }),
    startHere: [
      {
        id: "fallback-review",
        title: "Review uncertain items first",
        reason: "This saved dashboard has limited inventory context, so the decoder is staying conservative."
      }
    ]
  };
}

function getUniqueValues(items: DecodedInventoryItem[], reader: (item: DecodedInventoryItem) => string | undefined) {
  return Array.from(new Set(items.map(reader).filter((value): value is string => Boolean(value)))).sort();
}

function getCategoryTone(category: InventoryDecisionCategory) {
  if (category === "High caution / do not delete casually" || category === "Unknown") {
    return "gold" as const;
  }

  if (category === "Junk / low concern") {
    return "green" as const;
  }

  return "blue" as const;
}

function getRarityStyle(rarity?: string) {
  return rarity ? rarityStyles[rarity] ?? rarityStyles.Basic : rarityStyles.Basic;
}

function formatSources(item: DecodedInventoryItem) {
  return item.sources.map((source) => `${source.name} (${source.quantity})`).join(", ");
}

function stripMarkup(description?: string) {
  return description?.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function ItemIcon({ item, size = "sm" }: { item: DecodedInventoryItem; size?: "sm" | "lg" }) {
  const rarityStyle = getRarityStyle(item.rarity);
  const dimension = size === "lg" ? 80 : 48;

  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-midnight/70",
        rarityStyle.border,
        size === "lg" ? "h-20 w-20" : "h-12 w-12"
      )}
    >
      {item.icon ? (
        <Image src={item.icon} alt="" width={dimension} height={dimension} className="h-full w-full object-cover" unoptimized />
      ) : (
        <PackageCheck className={cn("text-parchment/38", size === "lg" ? "h-9 w-9" : "h-5 w-5")} aria-hidden />
      )}
      {item.quantity > 1 && size === "sm" && (
        <span className="absolute bottom-0 right-0 rounded-tl bg-ink/90 px-1.5 py-0.5 text-[10px] font-semibold text-parchment">
          {item.quantity > 999 ? "999+" : item.quantity}
        </span>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-parchment/10 bg-ink/36 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-parchment/45">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-parchment">{value}</p>
    </div>
  );
}

export function InventoryDecoder({ decoder, items = [], insights = [], compact = false }: InventoryDecoderProps) {
  const report = useMemo(() => decoder ?? buildFallbackDecoder(items, insights), [decoder, insights, items]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [rarity, setRarity] = useState("All");
  const [itemType, setItemType] = useState("All");
  const [source, setSource] = useState("All");
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const sourceOptions = useMemo(
    () => Array.from(new Set(report.items.flatMap((item) => item.sources.map((itemSource) => itemSource.name)))).sort(),
    [report.items]
  );
  const typeOptions = useMemo(() => getUniqueValues(report.items, (item) => item.type), [report.items]);
  const rarityOptions = useMemo(
    () =>
      getUniqueValues(report.items, (item) => item.rarity).sort(
        (left, right) => rarityOrder.indexOf(left) - rarityOrder.indexOf(right)
      ),
    [report.items]
  );
  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return report.items.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        item.itemName.toLowerCase().includes(normalizedSearch) ||
        item.reason.toLowerCase().includes(normalizedSearch) ||
        item.sources.some((itemSource) => itemSource.name.toLowerCase().includes(normalizedSearch));
      const matchesCategory = category === "All" || item.category === category;
      const matchesRarity = rarity === "All" || item.rarity === rarity;
      const matchesType = itemType === "All" || item.type === itemType;
      const matchesSource = source === "All" || item.sources.some((itemSource) => itemSource.name === source);

      return matchesSearch && matchesCategory && matchesRarity && matchesType && matchesSource;
    });
  }, [category, itemType, rarity, report.items, search, source]);
  const visibleItems = compact ? filteredItems.slice(0, 8) : filteredItems;

  function toggleExpanded(id: string) {
    setExpandedIds((current) => (current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id]));
  }

  return (
    <SectionCard className="p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
            <PackageCheck className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-parchment">Inventory decoder</h2>
            <p className="mt-1 text-sm text-parchment/60">
              Plain-English grouping across character inventory, bank, material storage, and equipped gear when available.
            </p>
          </div>
        </div>
        <StatusBadge tone="gold">Review, not deletion</StatusBadge>
      </div>

      <div className="mt-5 rounded-md border border-ember/28 bg-ember/10 p-4 text-sm leading-6 text-parchment/72">
        <div className="flex gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden />
          <p>When unsure, Adventurer&apos;s Codex recommends review, not deletion.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard label="Total items" value={report.summary.totalItemsAnalyzed.toLocaleString()} />
        <SummaryCard label="Unique items" value={report.summary.uniqueItems.toLocaleString()} />
        <SummaryCard label="High caution" value={report.summary.highCautionItems.toLocaleString()} />
        <SummaryCard label="Unknown" value={report.summary.unknownItems.toLocaleString()} />
        <SummaryCard label="Pressure" value={`${report.summary.inventoryPressureScore}/100`} />
      </div>

      <div className="mt-5 rounded-md border border-parchment/10 bg-ink/34 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-umber">Start Here</h3>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {report.startHere.map((item) => (
            <div key={item.id} className="rounded-md border border-parchment/10 bg-midnight/52 p-3">
              <p className="font-semibold text-parchment">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-parchment/58">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-[1.2fr_repeat(4,0.8fr)]">
        <label className="relative block">
          <span className="sr-only">Search inventory</span>
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-parchment/38" aria-hidden />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search item or source"
            className="w-full rounded-md border border-parchment/12 bg-ink/60 py-3 pl-10 pr-3 text-sm text-parchment outline-none transition placeholder:text-parchment/34 focus:border-umber/70 focus:ring-2 focus:ring-umber/20"
          />
        </label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-md border border-parchment/12 bg-ink/60 px-3 py-3 text-sm text-parchment outline-none">
          <option>All</option>
          {inventoryCategories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={rarity} onChange={(event) => setRarity(event.target.value)} className="rounded-md border border-parchment/12 bg-ink/60 px-3 py-3 text-sm text-parchment outline-none">
          <option>All</option>
          {rarityOptions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={itemType} onChange={(event) => setItemType(event.target.value)} className="rounded-md border border-parchment/12 bg-ink/60 px-3 py-3 text-sm text-parchment outline-none">
          <option>All</option>
          {typeOptions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={source} onChange={(event) => setSource(event.target.value)} className="rounded-md border border-parchment/12 bg-ink/60 px-3 py-3 text-sm text-parchment outline-none">
          <option>All</option>
          {sourceOptions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 grid gap-3">
        {visibleItems.length > 0 ? (
          visibleItems.map((item) => {
            const expanded = expandedIds.includes(item.id);
            const rarityStyle = getRarityStyle(item.rarity);
            const cleanDescription = stripMarkup(item.description);

            return (
              <div key={item.id} className={cn("rounded-md border bg-ink/34", item.highCaution ? rarityStyle.border : "border-parchment/10")}>
                <button
                  type="button"
                  onClick={() => toggleExpanded(item.id)}
                  className="flex w-full flex-col gap-3 p-4 text-left transition hover:bg-parchment/5 lg:flex-row lg:items-start lg:justify-between"
                >
                  <div className="flex min-w-0 gap-3">
                    <span className="mt-1 text-parchment/48">
                      {expanded ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />}
                    </span>
                    <ItemIcon item={item} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-parchment">{item.itemName}</p>
                      <p className="mt-1 text-sm text-parchment/54">
                        Qty {item.quantity.toLocaleString()} | {item.type ?? "Unknown type"} | {item.sources[0]?.name ?? "Unknown source"}
                      </p>
                      <p className="mt-1 text-xs text-parchment/45">{formatSources(item)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-medium", rarityStyle.border, rarityStyle.bg, rarityStyle.text)}>
                      {item.rarity ?? "Unknown rarity"}
                    </span>
                    <StatusBadge tone={getCategoryTone(item.category)}>{item.category}</StatusBadge>
                    <StatusBadge tone={item.confidence === "High" ? "green" : item.confidence === "Medium" ? "blue" : "neutral"}>
                      {item.confidence} confidence
                    </StatusBadge>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-parchment/10 px-4 pb-4 pt-4">
                    <div className="grid gap-4 md:grid-cols-[auto_1fr]">
                      <ItemIcon item={item} size="lg" />
                      <div className="min-w-0">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-parchment">{item.itemName}</h3>
                            <p className="mt-1 text-sm text-parchment/54">
                              {item.rarity ?? "Unknown rarity"} | {item.type ?? "Unknown type"} | Level{" "}
                              {typeof item.level === "number" ? item.level : "unknown"} | Quantity {item.quantity.toLocaleString()}
                            </p>
                          </div>
                          <StatusBadge tone={item.highCaution ? "gold" : "green"}>
                            {item.highCaution ? "High caution" : "Lower concern"}
                          </StatusBadge>
                        </div>

                        {cleanDescription && <p className="mt-3 text-sm leading-6 text-parchment/54">{cleanDescription}</p>}

                        <div className="mt-4 grid gap-3 lg:grid-cols-2">
                          <div className="rounded-md border border-parchment/10 bg-midnight/45 p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-umber">Codex explanation</p>
                            <p className="mt-2 text-sm leading-6 text-parchment/64">{item.reason}</p>
                          </div>
                          <div className="rounded-md border border-ember/22 bg-ember/10 p-3">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ember">Conservative recommendation</p>
                            <p className="mt-2 text-sm leading-6 text-parchment/68">
                              {item.highCaution
                                ? "Do not delete casually. Review this item in-game, especially if it is bound, valuable, unique, or tied to unlocks."
                                : "Review later when you are calm. Adventurer's Codex does not automate selling, deleting, or inventory actions."}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.sources.map((itemSource) => (
                            <StatusBadge key={`${item.id}-${itemSource.sourceType}-${itemSource.name}`} tone="neutral">
                              {itemSource.sourceType}: {itemSource.name} x{itemSource.quantity}
                            </StatusBadge>
                          ))}
                          {item.flags.map((flag) => (
                            <StatusBadge key={`${item.id}-${flag}`} tone="gold">
                              {flag}
                            </StatusBadge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="rounded-md border border-parchment/10 bg-ink/34 p-4">
            <h3 className="font-semibold text-parchment">No matching items</h3>
            <p className="mt-1 text-sm leading-6 text-parchment/58">
              Try clearing a filter. If inventory permissions are missing, the decoder will use whatever data is available.
            </p>
          </div>
        )}
      </div>
    </SectionCard>
  );
}
