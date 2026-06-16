import Link from "next/link";
import { ArrowRight, BookOpenCheck, Compass, ShieldCheck, Sparkles } from "lucide-react";
import { FeaturePill } from "@/components/feature-pill";
import { PublicSafetyBanner } from "@/components/public-safety-banner";
import { SectionCard } from "@/components/section-card";

export default function LandingPage() {
  return (
    <div className="space-y-10">
      <section className="grid min-h-[70vh] items-center gap-8 py-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-umber/30 bg-umber/10 px-4 py-2 text-sm text-parchment">
            <Sparkles className="h-4 w-4 text-umber" aria-hidden />
            Returner Mode MVP
          </div>
          <div className="space-y-5">
            <h1 className="max-w-4xl text-4xl font-semibold tracking-normal text-parchment sm:text-6xl">
              Adventurer&apos;s Codex for Guild Wars 2
            </h1>
            <p className="max-w-2xl text-xl leading-8 text-parchment/78">
              Know what you have. Know what it means. Know what to do next.
            </p>
            <p className="max-w-2xl text-base leading-7 text-parchment/64">
              A calm companion dashboard for returning players who want friendly guidance through characters,
              inventory, currencies, unfinished progress, and tonight&apos;s best next step.
            </p>
          </div>
          <PublicSafetyBanner />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/setup"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-umber px-5 py-3 font-semibold text-ink transition hover:bg-parchment focus:outline-none focus:ring-2 focus:ring-umber focus:ring-offset-2 focus:ring-offset-ink"
            >
              Start Returner Mode
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-md border border-parchment/18 px-5 py-3 font-semibold text-parchment transition hover:border-umber/50 hover:bg-umber/10"
            >
              Try Demo Mode
            </Link>
          </div>
        </div>

        <SectionCard className="p-6 shadow-panel">
          <div className="space-y-6">
            <div>
              <p className="text-sm uppercase tracking-[0.16em] text-umber">Tonight&apos;s preview</p>
              <h2 className="mt-2 text-2xl font-semibold text-parchment">A less noisy way back into Tyria</h2>
            </div>
            <div className="grid gap-3">
              <FeaturePill icon={ShieldCheck} title="Official API only" text="No game automation, overlays, memory reading, or gameplay interaction." />
              <FeaturePill icon={BookOpenCheck} title="Explain what matters" text="Turn old inventory piles and half-finished goals into plain-language guidance." />
              <FeaturePill icon={Compass} title="Plan one session" text="Pick a returner profile and available playtime, then get a focused route." />
              <FeaturePill icon={Sparkles} title="No key required" text="Public demo visitors can explore mock data before deciding whether to use a real API key." />
            </div>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
