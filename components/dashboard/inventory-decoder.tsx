import { PackageCheck } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { Gw2InventoryItem, Gw2ItemDetails, InventoryDecisionCategory, InventoryInsight } from "@/types";

type InventoryDecoderProps = {
  items: Array<Gw2InventoryItem & { details?: Gw2ItemDetails }>;
  insights?: InventoryInsight[];
};

const inventoryCategories: InventoryDecisionCategory[] = [
  "Keep",
  "Review before deleting",
  "Likely safe to sell",
  "Store/material",
  "Gear/equipment",
  "Consumable",
  "Crafting material",
  "Currency-like item",
  "Collection/achievement-related",
  "Unknown"
];

const cautiousCategories = new Set<InventoryDecisionCategory>([
  "Review before deleting",
  "Gear/equipment",
  "Collection/achievement-related",
  "Unknown"
]);

export function InventoryDecoder({ items, insights = [] }: InventoryDecoderProps) {
  const itemInsights = insights.filter((insight) => insight.itemId);
  const groupedInsights = inventoryCategories.map((category) => ({
    category,
    insights: itemInsights.filter((insight) => insight.category === category)
  }));

  return (
    <SectionCard className="p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
          <PackageCheck className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-parchment">Inventory decoder preview</h2>
          <p className="mt-1 text-sm text-parchment/60">Start with categories and confidence, not item-by-item anxiety.</p>
        </div>
      </div>

      {itemInsights.length > 0 ? (
        <div className="mt-5 grid gap-3">
          {groupedInsights.map(({ category, insights: categoryInsights }) => (
            <div key={category} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-semibold text-parchment">{category}</h3>
                  <p className="mt-1 text-sm text-parchment/58">
                    {categoryInsights.length > 0
                      ? categoryInsights
                          .slice(0, 4)
                          .map((insight) => insight.itemName)
                          .filter(Boolean)
                          .join(", ")
                      : "No resolved examples yet."}
                  </p>
                  {cautiousCategories.has(category) && (
                    <p className="mt-2 text-xs text-umber">Conservative mode: review these before selling or deleting.</p>
                  )}
                </div>
                <StatusBadge tone={categoryInsights.length > 0 ? "blue" : "neutral"}>{categoryInsights.length} items</StatusBadge>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <h3 className="font-semibold text-parchment">{item.details?.name ?? `Item ${item.id}`}</h3>
              <p className="mt-1 text-sm leading-6 text-parchment/58">
                {item.details?.description ?? "No item details available yet. Keep it until the decoder can classify it."}
              </p>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
