"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { PublicSafetyBanner } from "@/components/public-safety-banner";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import { maskApiKey, validateApiKey } from "@/lib/gw2/api";
import { buildDashboardData } from "@/lib/returner/dashboardData";
import { playtimeOptions, returnerProfiles } from "@/lib/returner/profiles";
import { saveApiKeyLocally, saveDashboardState } from "@/lib/storage/local";
import type { Gw2ApiTokenInfo, PlaytimeOption, ReturnerProfile } from "@/types";

const requiredPermissions = ["account", "characters", "inventories", "progression", "wallet"];
const optionalPermissions = ["unlocks", "builds"];
const recommendedPermissions = [...requiredPermissions, ...optionalPermissions];

export function ApiKeySetup() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState("");
  const [tokenInfo, setTokenInfo] = useState<Gw2ApiTokenInfo | undefined>();
  const [profile, setProfile] = useState<ReturnerProfile>("years-away");
  const [playtime, setPlaytime] = useState<PlaytimeOption>("60");
  const [storeKey, setStoreKey] = useState(false);
  const [status, setStatus] = useState<"idle" | "validating" | "building" | "valid" | "invalid">("idle");
  const [error, setError] = useState("");

  const permissions = useMemo(() => tokenInfo?.permissions ?? [], [tokenInfo]);
  const missingRecommendedPermissions = useMemo(
    () => recommendedPermissions.filter((permission) => !permissions.includes(permission)),
    [permissions]
  );
  const maskedKey = useMemo(() => maskApiKey(apiKey), [apiKey]);

  async function handleValidate() {
    setStatus("validating");
    setError("");

    const result = await validateApiKey(apiKey);

    if (!result.valid || !result.tokenInfo) {
      setStatus("invalid");
      setError(result.error ?? "That key could not be validated.");
      return;
    }

    setTokenInfo(result.tokenInfo);
    setStatus("valid");
  }

  async function continueWithState(mockMode: boolean) {
    setError("");
    setStatus("building");

    if (apiKey.trim() && storeKey) {
      saveApiKeyLocally(apiKey.trim());
    }

    const trimmedKey = apiKey.trim();
    let state = await buildDashboardData({
      apiKey: "",
      tokenInfo,
      profile,
      playtime,
      forceMock: true
    });

    if (trimmedKey && !mockMode) {
      try {
        state = await buildDashboardData({
          apiKey: trimmedKey,
          tokenInfo,
          profile,
          playtime,
          forceMock: false
        });
      } catch {
        setStatus("invalid");
        setError("The key validated, but account data could not be loaded. Check permissions and try again, or continue in mock mode.");
        return;
      }
    }

    saveDashboardState(state);
    router.push("/dashboard");
  }

  async function continueMockMode() {
    setStatus("building");
    const state = await buildDashboardData({
      apiKey: "",
      profile,
      playtime,
      forceMock: true
    });

    saveDashboardState(state);
    router.push("/dashboard");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Setup"
        title="Start with your API key, or explore in mock mode"
        description="Returner Mode uses only the official Guild Wars 2 API. It does not automate gameplay, inspect the game client, or interact with your account outside read-only API requests."
      />
      <PublicSafetyBanner />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <SectionCard className="p-5 sm:p-6">
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-umber/15 text-umber">
                <KeyRound className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-parchment">Guild Wars 2 API key</h2>
                <p className="mt-1 text-sm leading-6 text-parchment/62">
                  Paste a read-only key from your ArenaNet account page. For this MVP, local storage is optional and
                  only happens when you explicitly allow it.
                </p>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-parchment/82">API key</span>
              <input
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                type="password"
                autoComplete="off"
                spellCheck={false}
                placeholder="Paste key here, or leave empty for mock mode"
                className="mt-2 w-full rounded-md border border-parchment/14 bg-ink/72 px-4 py-3 text-parchment outline-none transition placeholder:text-parchment/35 focus:border-umber/70 focus:ring-2 focus:ring-umber/20"
              />
            </label>

            <div className="rounded-md border border-ember/28 bg-ember/10 p-4 text-sm leading-6 text-parchment/72">
              <div className="flex gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-ember" aria-hidden />
                <p>
                  Treat API keys as sensitive. This MVP can save the key in your browser&apos;s local storage only after
                  warning you. Future versions should offer encrypted storage or server-side key handling.
                </p>
              </div>
            </div>

            <label className="flex gap-3 rounded-md border border-parchment/10 bg-ink/34 p-4 text-sm text-parchment/72">
              <input
                type="checkbox"
                checked={storeKey}
                onChange={(event) => setStoreKey(event.target.checked)}
                className="mt-1 h-4 w-4 accent-umber"
              />
              Save this key locally in this browser after validation.
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleValidate}
                disabled={status === "validating" || status === "building"}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-umber px-5 py-3 font-semibold text-ink transition hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-70"
              >
                {status === "validating" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ShieldCheck className="h-4 w-4" aria-hidden />}
                Validate key
              </button>
              <button
                type="button"
                onClick={continueMockMode}
                className="rounded-md border border-parchment/18 px-5 py-3 font-semibold text-parchment transition hover:border-umber/50 hover:bg-umber/10"
              >
                Try Demo Mode
              </button>
            </div>

            {status === "invalid" && (
              <div className="rounded-md border border-ember/24 bg-ember/10 p-4 text-sm leading-6 text-parchment/72">
                <p className="font-semibold text-ember">GW2 API data could not be loaded.</p>
                <p className="mt-1">{error}</p>
                <button
                  type="button"
                  onClick={continueMockMode}
                  className="mt-3 rounded-md border border-parchment/18 px-4 py-2 font-semibold text-parchment transition hover:border-umber/50 hover:bg-umber/10"
                >
                  Continue safely in Demo Mode
                </button>
              </div>
            )}
            {status === "valid" && (
              <div className="rounded-md border border-moss/30 bg-moss/10 p-4">
                <div className="flex items-center gap-2 text-moss">
                  <CheckCircle2 className="h-5 w-5" aria-hidden />
                  <p className="font-semibold">Key validated</p>
                </div>
                <div className="mt-2 space-y-1 text-sm text-parchment/64">
                  {tokenInfo?.name && <p>Key name: {tokenInfo.name}</p>}
                  {maskedKey && <p>Saved/displayed as: {maskedKey}</p>}
                  <p>Available permissions are shown below. The full key is not displayed.</p>
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard className="p-5 sm:p-6">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-parchment">Returner profile</h2>
              <p className="mt-1 text-sm text-parchment/60">Pick the tone that fits tonight.</p>
            </div>

            <div className="grid gap-2">
              {returnerProfiles.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setProfile(item.id)}
                  className={`rounded-md border p-4 text-left transition ${
                    profile === item.id
                      ? "border-umber/70 bg-umber/12"
                      : "border-parchment/10 bg-ink/30 hover:border-parchment/24"
                  }`}
                >
                  <p className="font-medium text-parchment">{item.label}</p>
                  <p className="mt-1 text-sm text-parchment/56">{item.description}</p>
                </button>
              ))}
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-umber">Available playtime</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {playtimeOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPlaytime(item.id)}
                    className={`rounded-full border px-3 py-2 text-sm transition ${
                      playtime === item.id
                        ? "border-umber/70 bg-umber/16 text-parchment"
                        : "border-parchment/12 text-parchment/68 hover:border-parchment/28"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-umber">Recommended permissions</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {recommendedPermissions.map((permission) => {
                  const available = permissions.includes(permission);
                  const optional = optionalPermissions.includes(permission);
                  return (
                    <StatusBadge key={permission} tone={available || !tokenInfo ? "green" : optional ? "blue" : "neutral"}>
                      {permission}
                      {optional ? " optional" : ""}
                    </StatusBadge>
                  );
                })}
              </div>
              {tokenInfo && missingRecommendedPermissions.length > 0 && (
                <div className="mt-3 rounded-md border border-umber/24 bg-umber/10 p-3 text-sm leading-6 text-parchment/70">
                  <p className="font-semibold text-parchment">Some recommended permissions are missing.</p>
                  <p className="mt-1">
                    Missing: {missingRecommendedPermissions.join(", ")}. The public demo dashboard will still load and
                    explain which sections have limited data.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => continueWithState(!apiKey.trim())}
              disabled={status === "building" || (apiKey.trim().length > 0 && status !== "valid")}
              className="w-full rounded-md bg-parchment px-5 py-3 font-semibold text-ink transition hover:bg-umber disabled:cursor-not-allowed disabled:opacity-45"
            >
              {status === "building" ? "Building dashboard..." : "Build my dashboard"}
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
