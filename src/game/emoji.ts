import { NOUN_EMOJI } from "./data/nouns";
import { DEFAULT_MOVES } from "./rules";

const DEFAULT_EMOJI: ReadonlyMap<string, string> = new Map(
  DEFAULT_MOVES.map((move) => [move.name.toLowerCase(), move.emoji]),
);

export function emojiForName(name: string, fallback: string): string {
  const words = name.trim().toLowerCase().split(/\s+/);

  for (const word of words) {
    const emoji = NOUN_EMOJI.get(word) ?? DEFAULT_EMOJI.get(word);
    if (emoji !== undefined) return emoji;
  }

  return fallback;
}
