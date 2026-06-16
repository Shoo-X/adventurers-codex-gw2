import { Moon } from "lucide-react";
import { SectionCard } from "@/components/section-card";

type WorryLaterProps = {
  items: string[];
};

export function WorryLater({ items }: WorryLaterProps) {
  return (
    <SectionCard className="p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
          <Moon className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-parchment">Do not worry about this yet</h2>
          <p className="mt-1 text-sm text-parchment/60">These can wait until your footing is back.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item} className="rounded-md border border-parchment/10 bg-ink/34 p-3 text-sm text-parchment/66">
            {item}
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
