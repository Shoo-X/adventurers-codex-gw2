import { CalendarDays, Crown, Trophy, Users } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { Gw2Account, Gw2AccountSnapshot } from "@/types";

type AccountSnapshotProps = {
  account: Gw2Account;
  mockMode: boolean;
  snapshot?: Gw2AccountSnapshot;
};

function yearsSince(date: string) {
  const created = new Date(date).getTime();
  const years = (Date.now() - created) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(0, Math.floor(years));
}

export function AccountSnapshot({ account, mockMode, snapshot }: AccountSnapshotProps) {
  const stats = [
    { label: "Account age", value: `${yearsSince(snapshot?.created ?? account.created)} years`, icon: CalendarDays },
    { label: "Expansions", value: (snapshot?.access.length ?? account.access.length).toString(), icon: Crown },
    { label: "Inventory pressure", value: `${snapshot?.inventoryPressureScore ?? 0}/100`, icon: Trophy },
    { label: "Characters", value: (snapshot?.characters.length ?? 0).toString(), icon: Users }
  ];

  return (
    <SectionCard className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-parchment">{snapshot?.accountName ?? account.name}</h2>
            <StatusBadge tone={mockMode ? "blue" : "green"}>{mockMode ? "Demo mode" : "Real account data"}</StatusBadge>
          </div>
          <p className="mt-2 text-sm text-parchment/60">
            Account snapshot for orientation. This is a map, not a judgment.
          </p>
        </div>
        {account.commander && <StatusBadge tone="gold">Commander tag unlocked</StatusBadge>}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
              <Icon className="h-5 w-5 text-umber" aria-hidden />
              <p className="mt-3 text-2xl font-semibold text-parchment">{stat.value}</p>
              <p className="mt-1 text-sm text-parchment/55">{stat.label}</p>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}
