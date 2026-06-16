import { Hammer, HeartPulse, Shield } from "lucide-react";
import { SectionCard } from "@/components/section-card";
import { StatusBadge } from "@/components/status-badge";
import type { CharacterRecommendation, Gw2Character } from "@/types";

type CharacterCardsProps = {
  characters: Gw2Character[];
  recommendations?: CharacterRecommendation[];
};

export function CharacterCards({ characters, recommendations = [] }: CharacterCardsProps) {
  return (
    <SectionCard className="p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-parchment">Characters</h2>
          <p className="mt-1 text-sm text-parchment/60">Pick one anchor character before solving the whole account.</p>
        </div>
        <StatusBadge tone="blue">{characters.length} found</StatusBadge>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        {characters.length > 0 ? characters.map((character) => (
          <article key={character.name} className="rounded-md border border-parchment/10 bg-ink/34 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-parchment">{character.name}</h3>
                <p className="mt-1 text-sm text-parchment/56">
                  Level {character.level} {character.race} {character.profession}
                </p>
              </div>
              <StatusBadge tone={character.level === 80 ? "green" : "neutral"}>{character.level === 80 ? "Ready" : "Leveling"}</StatusBadge>
            </div>
            {recommendations.find((recommendation) => recommendation.characterName === character.name) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {recommendations
                  .find((recommendation) => recommendation.characterName === character.name)
                  ?.tags.slice(0, 3)
                  .map((tag) => (
                    <StatusBadge key={tag} tone="gold">
                      {tag}
                    </StatusBadge>
                  ))}
              </div>
            )}
            <div className="mt-4 grid gap-2 text-sm text-parchment/62">
              <div className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4 text-ember" aria-hidden />
                {character.deaths} deaths recorded
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-ward" aria-hidden />
                {character.equipmentTabs ?? 1} equipment tabs
              </div>
              <div className="flex items-center gap-2">
                <Hammer className="h-4 w-4 text-umber" aria-hidden />
                {character.crafting.map((craft) => `${craft.discipline} ${craft.rating}`).join(", ") || "No crafting data"}
              </div>
              {recommendations.find((recommendation) => recommendation.characterName === character.name)?.suggestedNextAction && (
                <p className="rounded-md bg-parchment/8 p-3 text-parchment/70">
                  {recommendations.find((recommendation) => recommendation.characterName === character.name)?.suggestedNextAction}
                </p>
              )}
            </div>
          </article>
        )) : (
          <div className="rounded-md border border-parchment/10 bg-ink/34 p-4 text-sm text-parchment/66 lg:col-span-3">
            No character data is available yet. Check the `characters` permission or continue with a conservative account plan.
          </div>
        )}
      </div>
    </SectionCard>
  );
}
