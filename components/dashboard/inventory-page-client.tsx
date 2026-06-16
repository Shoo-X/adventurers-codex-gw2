"use client";

import Link from "next/link";
import { Loader2, RefreshCcw } from "lucide-react";
import { InventoryDecoder } from "@/components/dashboard/inventory-decoder";
import { MissingPermissions } from "@/components/dashboard/missing-permissions";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { useDashboardState } from "@/components/dashboard/use-dashboard-state";

export function InventoryPageClient() {
  const { state, loading, error, refreshDashboardData } = useDashboardState();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inventory Decoder"
        title="Turn old item clutter into review piles"
        description="A conservative, plain-English read of character inventory, bank, material storage, and equipped gear when permissions allow."
        action={<StatusBadge tone={state.mockMode ? "blue" : "green"}>{state.mockMode ? "Demo mode" : "Real account data"}</StatusBadge>}
      />

      <div className="rounded-lg border border-parchment/10 bg-ink/45 p-4 text-sm text-parchment/68">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>Use this as a calm review guide. The app explains item risk and purpose; it never performs in-game actions.</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => refreshDashboardData()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCcw className="h-4 w-4" aria-hidden />}
              Refresh Data
            </button>
            <Link href="/dashboard" className="inline-flex items-center justify-center rounded-md border border-parchment/16 px-3 py-2 font-semibold text-parchment transition hover:bg-umber/10">
              Back to dashboard
            </Link>
          </div>
        </div>
        {error && <p className="mt-3 text-ember">{error}</p>}
      </div>

      <InventoryDecoder decoder={state.inventoryDecoder} items={state.inventoryPreview} insights={state.returnerReport?.inventoryInsights} />
      <MissingPermissions warnings={state.accountSnapshot?.missingPermissionWarnings ?? []} />
    </div>
  );
}
