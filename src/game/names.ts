import { colors } from "unique-names-generator";
import { MOVE_ADJECTIVES } from "./data/adjectives";
import { MOVE_NOUNS } from "./data/nouns";
import { emojiForName } from "./emoji";

export interface NameIdea {
  name: string;
  emoji: string;
}

export const FALLBACK_EMOJI = "✨";

const MODIFIERS: readonly string[] = [...colors, ...MOVE_ADJECTIVES];

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export const ALL_GENERATED_NAMES: readonly string[] = MODIFIERS.flatMap(
  (modifier) => MOVE_NOUNS.map((noun) => `${capitalize(modifier)} ${noun.name}`),
);

const NOUN_NAMES: ReadonlySet<string> = new Set(
  MOVE_NOUNS.map((noun) => noun.name.toLowerCase()),
);

function normalize(name: string): string {
  return name.trim().toLowerCase();
}

function nounsInName(name: string): string[] {
  return normalize(name)
    .split(/\s+/)
    .filter((word) => NOUN_NAMES.has(word));
}

function nounOfGeneratedName(name: string): string {
  const words = normalize(name).split(" ");
  return words[words.length - 1];
}

export function generateMoveName(
  usedNames: Iterable<string>,
  random: () => number = Math.random,
): NameIdea {
  const used = new Set<string>();
  const usedNouns = new Set<string>();
  for (const name of usedNames) {
    used.add(normalize(name));
    for (const noun of nounsInName(name)) usedNouns.add(noun);
  }

  const withFreshNoun = ALL_GENERATED_NAMES.filter(
    (name) =>
      !used.has(normalize(name)) &&
      !usedNouns.has(nounOfGeneratedName(name)),
  );
  const available =
    withFreshNoun.length > 0
      ? withFreshNoun
      : ALL_GENERATED_NAMES.filter((name) => !used.has(normalize(name)));
  if (available.length === 0) {
    throw new Error("All generated move names are already in use.");
  }

  const value = Math.min(Math.max(random(), 0), 0.999999999);
  const name = available[Math.floor(value * available.length)];
  return { name, emoji: emojiForName(name, FALLBACK_EMOJI) };
}
