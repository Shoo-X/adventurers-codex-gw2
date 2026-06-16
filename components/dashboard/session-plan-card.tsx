import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import type { SessionPlan } from "@/types";

type SessionPlanCardProps = {
  plan: SessionPlan;
};

export function SessionPlanCard({ plan }: SessionPlanCardProps) {
  return (
    <SectionCard className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
            <Clock3 className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-parchment">Tonight&apos;s play plan</h2>
            <p className="mt-1 text-sm text-parchment/60">{plan.summary}</p>
          </div>
        </div>
        <Link href="/planner" className="inline-flex items-center gap-2 rounded-md bg-umber px-4 py-2 text-sm font-semibold text-ink transition hover:bg-parchment">
          Open planner
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="mt-5 grid gap-3">
        {plan.steps.map((step) => (
          <div key={step.id} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-parchment">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-parchment/58">{step.detail}</p>
              </div>
              <span className="shrink-0 rounded-full bg-parchment/8 px-3 py-1 text-sm text-parchment/70">{step.minutes}m</span>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}
