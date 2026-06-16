import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  children: React.ReactNode;
  tone?: "gold" | "green" | "blue" | "red" | "neutral";
};

const tones = {
  gold: "border-umber/35 bg-umber/12 text-umber",
  green: "border-moss/35 bg-moss/12 text-moss",
  blue: "border-ward/35 bg-ward/12 text-ward",
  red: "border-ember/35 bg-ember/12 text-ember",
  neutral: "border-parchment/18 bg-parchment/8 text-parchment/76"
};

export function StatusBadge({ children, tone = "neutral" }: StatusBadgeProps) {
  return <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-medium", tones[tone])}>{children}</span>;
}
