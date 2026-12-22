import { describe, expect, it } from "vitest";
import { randomInt } from "./random";

describe("randomInt", () => {
  it("always returns 0 for max = 1", () => {
    for (let i = 0; i < 20; i += 1) {
      expect(randomInt(1)).toBe(0);
    }
  });

  it("stays within [0, max) and reaches every value", () => {
    for (const max of [2, 3, 5, 7, 60]) {
      const seen = new Set<number>();

      for (let i = 0; i < max * 40; i += 1) {
        const value = randomInt(max);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(max);
        seen.add(value);
      }

      expect(seen.size).toBe(max);
    }
  });

  it("is roughly uniform", () => {
    const buckets = [0, 0, 0];
    const samples = 6000;

    for (let i = 0; i < samples; i += 1) {
      buckets[randomInt(3)] += 1;
    }

    for (const count of buckets) {
      expect(count).toBeGreaterThan(samples / 3 - 250);
      expect(count).toBeLessThan(samples / 3 + 250);
    }
  });

  it("rejects invalid max values", () => {
    for (const badMax of [0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => randomInt(badMax)).toThrow(RangeError);
    }
  });
});
