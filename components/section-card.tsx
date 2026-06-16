import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function SectionCard({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <section className={cn("parchment-surface rounded-lg", className)} {...props} />;
}
