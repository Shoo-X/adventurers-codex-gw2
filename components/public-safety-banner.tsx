import { ShieldCheck } from "lucide-react";

export function PublicSafetyBanner() {
  return (
    <div className="rounded-md border border-moss/28 bg-moss/10 p-4 text-sm leading-6 text-parchment/72">
      <div className="flex gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-moss" aria-hidden />
        <p>
          Adventurer&apos;s Codex is read-only. It does not automate gameplay, read game memory, inspect packets, or
          interact with the Guild Wars 2 client.
        </p>
      </div>
    </div>
  );
}
