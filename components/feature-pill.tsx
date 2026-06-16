import type { LucideIcon } from "lucide-react";

type FeaturePillProps = {
  icon: LucideIcon;
  title: string;
  text: string;
};

export function FeaturePill({ icon: Icon, title, text }: FeaturePillProps) {
  return (
    <div className="flex gap-3 rounded-md border border-parchment/10 bg-ink/32 p-4">
      <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ward/14 text-ward">
        <Icon className="h-5 w-5" aria-hidden />
      </div>
      <div>
        <h3 className="font-semibold text-parchment">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-parchment/62">{text}</p>
      </div>
    </div>
  );
}
