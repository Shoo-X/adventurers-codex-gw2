"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, PackageCheck, Search, ShieldAlert } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { inventoryCategoryReasons } from "@/lib/returner/inventoryDecoder";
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

function formatSources(item: DecodedInventoryItem) {
  return item.sources.map((source) => `${source.name} (${source.quantity})`).join(", ");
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

            return (
              <div key={item.id} className="rounded-md border border-parchment/10 bg-ink/34">
                <button
                  type="button"
                  onClick={() => toggleExpanded(item.id)}
                  className="flex w-full flex-col gap-3 p-4 text-left transition hover:bg-parchment/5 lg:flex-row lg:items-start lg:justify-between"
                >
                  <div className="flex min-w-0 gap-3">
                    <span className="mt-1 text-parchment/48">{expanded ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronRight className="h-4 w-4" aria-hidden />}</span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-parchment">{item.itemName}</p>
                      <p className="mt-1 text-sm text-parchment/54">
                        Qty {item.quantity.toLocaleString()} · {item.rarity ?? "Unknown rarity"} · {item.type ?? "Unknown type"}
                      </p>
                      <p className="mt-1 text-xs text-parchment/45">{formatSources(item)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <StatusBadge tone={getCategoryTone(item.category)}>{item.category}</StatusBadge>
                    <StatusBadge tone={item.confidence === "High" ? "green" : item.confidence === "Medium" ? "blue" : "neutral"}>
                      {item.confidence} confidence
                    </StatusBadge>
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-parchment/10 px-4 pb-4 pt-3 text-sm leading-6 text-parchment/62">
                    <p>{item.reason}</p>
                    {item.description && <p className="mt-2 text-parchment/48">{item.description}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.sources.map((itemSource) => (
                        <StatusBadge key={`${item.id}-${itemSource.sourceType}-${itemSource.name}`} tone="neutral">
                          {itemSource.sourceType}: {itemSource.name} x{itemSource.quantity}
                        </StatusBadge>
                      ))}
                      {item.flags.slice(0, 5).map((flag) => (
                        <StatusBadge key={`${item.id}-${flag}`} tone="gold">
                          {flag}
                        </StatusBadge>
                      ))}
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
