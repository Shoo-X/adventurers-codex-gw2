import { ShieldAlert } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";

type MissingPermissionsProps = {
  warnings: string[];
};

export function MissingPermissions({ warnings }: MissingPermissionsProps) {
  return (
    <SectionCard className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ember/14 text-ember">
            <ShieldAlert className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-parchment">Missing permissions</h2>
            <p className="mt-1 text-sm text-parchment/60">
              Missing data will never crash the dashboard. Returner Mode simply narrows the advice and keeps unclear
              sections conservative.
            </p>
          </div>
        </div>
        <StatusBadge tone={warnings.length > 0 ? "red" : "green"}>{warnings.length > 0 ? `${warnings.length} warnings` : "Complete enough"}</StatusBadge>
      </div>
      <div className="mt-5 grid gap-2">
        {warnings.length > 0 ? (
          warnings.map((warning) => (
            <div key={warning} className="rounded-md border border-ember/20 bg-ember/10 p-3 text-sm text-parchment/72">
              {warning}
            </div>
          ))
        ) : (
          <div className="rounded-md border border-moss/20 bg-moss/10 p-3 text-sm text-parchment/72">
            No missing permission warnings for the currently loaded data. If a public demo visitor skips the API key,
            mock data keeps the experience explorable.
          </div>
        )}
      </div>
    </SectionCard>
  );
}
