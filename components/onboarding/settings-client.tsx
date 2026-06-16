"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Github, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { clearApiKey, getApiKeyLocally } from "@/lib/storage/local";

export function SettingsClient() {
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    setHasKey(Boolean(getApiKeyLocally()));
  }, []);

  function handleClearKey() {
    clearApiKey();
    setHasKey(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Safety boundaries and local storage"
        description="Returner Mode is a companion dashboard. It reads official API data with your permission and never automates gameplay."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-moss/14 text-moss">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Boundaries</h2>
              <div className="mt-4 grid gap-2 text-sm text-parchment/68">
                <p>Uses the official Guild Wars 2 API and user-provided keys.</p>
                <p>Does not read game memory, inspect packets, create macros, or interact with the game client.</p>
                <p>Does not automate gameplay, movement, combat, inventory actions, trading, or chat.</p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ward/14 text-ward">
              <Github className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-parchment">Public demo feedback</h2>
              <p className="mt-2 text-sm leading-6 text-parchment/62">
                Found a bug or confusing flow? Open a GitHub issue, but do not include API keys, screenshots that show
                keys, or private account details.
              </p>
              <a
                href="https://github.com/Shoo-X/adventurers-codex-gw2/issues"
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-md border border-parchment/16 px-4 py-3 font-semibold text-parchment transition hover:bg-umber/10"
              >
                <Github className="h-4 w-4" aria-hidden />
                Report an issue on GitHub
              </a>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-parchment">Local API key</h2>
              <p className="mt-2 text-sm leading-6 text-parchment/62">
                This MVP can store the key in browser local storage. Future versions should add encrypted or
                server-side storage options.
              </p>
            </div>
            <StatusBadge tone={hasKey ? "green" : "neutral"}>{hasKey ? "Stored" : "Not stored"}</StatusBadge>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleClearKey}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-ember/34 px-4 py-3 font-semibold text-ember transition hover:bg-ember/10"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Clear saved key
            </button>
            <Link
              href="/setup"
              className="inline-flex items-center justify-center rounded-md bg-umber px-4 py-3 font-semibold text-ink transition hover:bg-parchment"
            >
              Update setup
            </Link>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
