import { PackageCheck } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { Gw2InventoryItem, Gw2ItemDetails } from "@/types";

type InventoryDecoderProps = {
  items: Array<Gw2InventoryItem & { details?: Gw2ItemDetails }>;
};

const rarityTone: Record<string, "gold" | "green" | "blue" | "neutral"> = {
  Legendary: "gold",
  Ascended: "gold",
  Exotic: "blue",
  Rare: "green"
};

export function InventoryDecoder({ items }: InventoryDecoderProps) {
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

      <div className="mt-5 grid gap-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-semibold text-parchment">{item.details?.name ?? `Item ${item.id}`}</h3>
                <p className="mt-1 text-sm leading-6 text-parchment/58">
                  {item.details?.description ?? "No item details available yet. Keep it until the decoder can classify it."}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <StatusBadge tone={rarityTone[item.details?.rarity ?? ""] ?? "neutral"}>{item.details?.rarity ?? "Unknown"}</StatusBadge>
                <StatusBadge tone="neutral">x{item.count}</StatusBadge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
