"use client";

import { useState } from "react";
import { CheckSquare } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import type { SessionPlan } from "@/types";

type ProgressChecklistProps = {
  plan: SessionPlan;
};

export function ProgressChecklist({ plan }: ProgressChecklistProps) {
  const [items, setItems] = useState(plan.checklist);

  function toggleItem(id: string) {
    setItems((currentItems) =>
      currentItems.map((item) => (item.id === id ? { ...item, complete: !item.complete } : item))
    );
  }

  const completeCount = items.filter((item) => item.complete).length;

  return (
    <SectionCard className="p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
          <CheckSquare className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-parchment">Progress checklist</h2>
          <p className="mt-1 text-sm text-parchment/60">
            {completeCount} of {items.length} complete
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-2">
        {items.map((item) => (
          <label key={item.id} className="flex items-center gap-3 rounded-md border border-parchment/10 bg-ink/34 p-3 text-sm text-parchment/72">
            <input
              type="checkbox"
              checked={item.complete}
              onChange={() => toggleItem(item.id)}
              className="h-4 w-4 accent-umber"
            />
            <span className={item.complete ? "text-parchment/42 line-through" : ""}>{item.label}</span>
          </label>
        ))}
      </div>
    </SectionCard>
  );
}
