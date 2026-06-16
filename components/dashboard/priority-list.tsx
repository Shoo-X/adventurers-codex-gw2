import { Target } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { ReturnerPriority, ReturnerPriorityAnalysis } from "@/types";

type PriorityListProps = {
  priorities: Array<ReturnerPriority | ReturnerPriorityAnalysis>;
};

export function PriorityList({ priorities }: PriorityListProps) {
  return (
    <SectionCard className="p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-umber/15 text-umber">
          <Target className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-parchment">Top 5 recommended priorities</h2>
          <p className="mt-1 text-sm text-parchment/60">Ordered for calm re-entry and visible progress.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {priorities.map((priority, index) => (
          <article key={priority.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-umber">Priority {index + 1}</p>
                <h3 className="mt-1 font-semibold text-parchment">{priority.title}</h3>
                <p className="mt-2 text-sm leading-6 text-parchment/60">
                  {"why" in priority ? priority.why : priority.reason}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <StatusBadge tone="blue">{priority.category}</StatusBadge>
                <StatusBadge tone={priority.effort === "Low" ? "green" : "gold"}>{priority.effort} effort</StatusBadge>
                <StatusBadge>{"confidence" in priority ? `${priority.confidence}${typeof priority.confidence === "number" ? "%" : ""}` : ""}</StatusBadge>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionCard>
  );
}
