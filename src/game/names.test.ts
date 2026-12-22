import { describe, expect, it } from "vitest";
import { colors } from "unique-names-generator";
import { MOVE_ADJECTIVES } from "./data/adjectives";
import { MOVE_NOUNS, NOUN_EMOJI } from "./data/nouns";
import { emojiForName } from "./emoji";
import { ALL_GENERATED_NAMES, generateMoveName } from "./names";
import { DEFAULT_MOVES } from "./rules";

describe("generated move dictionaries", () => {
  it("has unique noun names that do not clash with the default moves", () => {
    const names = MOVE_NOUNS.map((noun) => noun.name.toLowerCase());
    expect(new Set(names).size).toBe(MOVE_NOUNS.length);

    const defaults = new Set(DEFAULT_MOVES.map((move) => move.name.toLowerCase()));
    for (const name of names) {
      expect(defaults.has(name)).toBe(false);
    }
  });

  it("gives every noun a non-empty emoji and keeps the lookup map in sync", () => {
    for (const noun of MOVE_NOUNS) {
      expect(noun.emoji.length).toBeGreaterThan(0);
      expect(NOUN_EMOJI.get(noun.name.toLowerCase())).toBe(noun.emoji);
    }
  });

  it("uses clean lowercase adjectives that do not duplicate library colours", () => {
    for (const adjective of MOVE_ADJECTIVES) {
      expect(adjective).toMatch(/^[a-z]+$/);
    }

    const combined = new Set<string>([...colors, ...MOVE_ADJECTIVES]);
    expect(combined.size).toBe(colors.length + MOVE_ADJECTIVES.length);
  });
});

describe("ALL_GENERATED_NAMES", () => {
  it("contains every modifier × noun combination exactly once", () => {
    const modifiers = [...colors, ...MOVE_ADJECTIVES];
    expect(ALL_GENERATED_NAMES).toHaveLength(
      modifiers.length * MOVE_NOUNS.length,
    );
    expect(new Set(ALL_GENERATED_NAMES).size).toBe(ALL_GENERATED_NAMES.length);
    expect(ALL_GENERATED_NAMES).toContain("Crimson Falcon");
    expect(ALL_GENERATED_NAMES).toContain("Wild Lantern");
  });
});

describe("generateMoveName", () => {
  it("picks the first available title when random() returns 0", () => {
    const idea = generateMoveName([], () => 0);
    expect(idea.name).toBe(ALL_GENERATED_NAMES[0]);
    expect(idea.name).toBe("Amaranth Falcon");
    expect(idea.emoji).toBe("🦅");
  });

  it("picks the last available title when random() is near 1", () => {
    const idea = generateMoveName([], () => 0.999999);
    expect(idea.name).toBe(ALL_GENERATED_NAMES[ALL_GENERATED_NAMES.length - 1]);
    expect(idea.name).toBe("Wild Lantern");
    expect(idea.emoji).toBe("🏮");
  });

  it("never returns a used title (case-insensitive, trimmed)", () => {
    const first = ALL_GENERATED_NAMES[0];
    const second = ALL_GENERATED_NAMES[1];

    const idea = generateMoveName([`  ${first.toUpperCase()} `], () => 0);
    expect(idea.name).toBe(second);
    expect(idea.emoji).toBe("🐺");
  });

  it("returns the only remaining title when everything else is taken", () => {
    const free = ALL_GENERATED_NAMES[1234];
    const used = ALL_GENERATED_NAMES.filter((name) => name !== free);

    for (const value of [0, 0.5, 0.999999]) {
      const idea = generateMoveName(used, () => value);
      expect(idea.name).toBe(free);
      expect(idea.emoji).toBe(emojiForName(free, "?"));
    }
  });

  it("throws when every generated title is already used", () => {
    expect(() => generateMoveName(ALL_GENERATED_NAMES)).toThrow(
      /already in use/,
    );
  });

  it("does not reuse a noun that is already in play", () => {
    const idea = generateMoveName(["Gray Tsunami"], () => 0);
    expect(idea.name).toBe("Amaranth Falcon");
    expect(idea.emoji).not.toBe("🌊");
  });

  it("recognises an already used noun regardless of case and extra words", () => {
    const idea = generateMoveName(["  big TSUNAMI  "], () => 0);
    expect(idea.name).toBe("Amaranth Falcon");
  });

  it("keeps nouns distinct until every noun is taken, then falls back to unused titles", () => {
    const used: string[] = [];
    for (let i = 0; i < MOVE_NOUNS.length; i += 1) {
      const idea = generateMoveName(used, () => 0.5);
      used.push(idea.name);
    }

    const nouns = used.map((name) => name.split(" ")[1].toLowerCase());
    expect(new Set(nouns).size).toBe(MOVE_NOUNS.length);

    const extra = generateMoveName(used, () => 0);
    expect(used.map((name) => name.toLowerCase())).not.toContain(
      extra.name.toLowerCase(),
    );
    expect(extra.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(NOUN_EMOJI.get(extra.name.split(" ")[1].toLowerCase())).toBe(
      extra.emoji,
    );
  });

  it("keeps generating unique titles in '<Modifier> <Noun>' format with matching icons", () => {
    const used: string[] = [];

    for (let i = 0; i < 30; i += 1) {
      const idea = generateMoveName(used);
      expect(idea.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);

      const noun = idea.name.split(" ")[1].toLowerCase();
      expect(NOUN_EMOJI.get(noun)).toBe(idea.emoji);

      const lowerUsed = used.map((name) => name.toLowerCase());
      expect(lowerUsed).not.toContain(idea.name.toLowerCase());
      used.push(idea.name);
    }

    expect(new Set(used).size).toBe(30);
  });

  it("uses Math.random by default and varies the result", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 20; i += 1) {
      seen.add(generateMoveName([]).name);
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});
