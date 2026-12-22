import { describe, expect, it } from "vitest";
import {
  DEFAULT_MOVES,
  MAX_NAME_LENGTH,
  MIN_MOVES,
  beats,
  getRoundResult,
  isValidMoveCount,
  movesBeatenBy,
  movesThatBeat,
  validateMoves,
} from "./rules";

const isUniqueBy = <T, K extends keyof T>(
  items: readonly T[],
  key: K,
): boolean => {
  return new Set(items.map((item) => item[key])).size === items.length;
};

describe("isValidMoveCount", () => {
  it("accepts odd numbers starting from 3", () => {
    for (const count of [3, 5, 7, 9, 11, 21, 101]) {
      expect(isValidMoveCount(count)).toBe(true);
    }
  });

  it("rejects even numbers, numbers under 3 and non-integers", () => {
    for (const count of [
      -3,
      0,
      1,
      2,
      4,
      6,
      10,
      3.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]) {
      expect(isValidMoveCount(count)).toBe(false);
    }
  });
});

describe("DEFAULT_MOVES", () => {
  it("contains the classic Rock / Paper / Scissors in this order", () => {
    expect(MIN_MOVES).toBe(3);
    expect(DEFAULT_MOVES).toHaveLength(MIN_MOVES);
    expect(DEFAULT_MOVES.map((move) => move.name)).toEqual([
      "Rock",
      "Paper",
      "Scissors",
    ]);
    expect(DEFAULT_MOVES.map((move) => move.id)).toEqual([
      "rock",
      "paper",
      "scissors",
    ]);
  });

  it("has unique ids, names and emojis", () => {
    expect(isUniqueBy(DEFAULT_MOVES, "id")).toBe(true);
    expect(isUniqueBy(DEFAULT_MOVES, "name")).toBe(true);
    expect(isUniqueBy(DEFAULT_MOVES, "emoji")).toBe(true);
  });

  it("has unique names even when compared case-insensitively", () => {
    const names = DEFAULT_MOVES.map((move) => move.name.trim().toLowerCase());
    expect(new Set(names).size).toBe(DEFAULT_MOVES.length);
  });
});

describe("classic 3-move game (Rock = 0, Paper = 1, Scissors = 2)", () => {
  const ROCK = 0;
  const PAPER = 1;
  const SCISSORS = 2;
  const N = 3;

  it("Paper beats Rock, Scissors beats Paper, Rock beats Scissors", () => {
    expect(beats(PAPER, ROCK, N)).toBe(true);
    expect(beats(SCISSORS, PAPER, N)).toBe(true);
    expect(beats(ROCK, SCISSORS, N)).toBe(true);
  });

  it("does not let the losing move beat the winning one", () => {
    expect(beats(ROCK, PAPER, N)).toBe(false);
    expect(beats(PAPER, SCISSORS, N)).toBe(false);
    expect(beats(SCISSORS, ROCK, N)).toBe(false);
  });

  it("is not a win when both moves are equal", () => {
    for (const move of [ROCK, PAPER, SCISSORS]) {
      expect(beats(move, move, N)).toBe(false);
      expect(getRoundResult(move, move, N)).toBe("draw");
    }
  });

  it("returns win, lose and draw from the player's point of view", () => {
    expect(getRoundResult(ROCK, SCISSORS, N)).toBe("win");
    expect(getRoundResult(PAPER, ROCK, N)).toBe("win");
    expect(getRoundResult(SCISSORS, PAPER, N)).toBe("win");

    expect(getRoundResult(ROCK, PAPER, N)).toBe("lose");
    expect(getRoundResult(PAPER, SCISSORS, N)).toBe("lose");
    expect(getRoundResult(SCISSORS, ROCK, N)).toBe("lose");
  });

  it("lists who beats whom", () => {
    expect(movesBeatenBy(ROCK, N)).toEqual([SCISSORS]);
    expect(movesBeatenBy(PAPER, N)).toEqual([ROCK]);
    expect(movesBeatenBy(SCISSORS, N)).toEqual([PAPER]);

    expect(movesThatBeat(ROCK, N)).toEqual([PAPER]);
    expect(movesThatBeat(PAPER, N)).toEqual([SCISSORS]);
    expect(movesThatBeat(SCISSORS, N)).toEqual([ROCK]);
  });
});

describe("generalized 5-move game [Rock, Fire, Paper, Scissors, Osiris]", () => {
  const ROCK = 0;
  const FIRE = 1;
  const PAPER = 2;
  const SCISSORS = 3;
  const OSIRIS = 4;
  const N = 5;

  it("lets every move beat the two moves just before it", () => {
    expect(beats(FIRE, ROCK, N)).toBe(true);
    expect(beats(FIRE, OSIRIS, N)).toBe(true);
    expect(beats(PAPER, FIRE, N)).toBe(true);
    expect(beats(PAPER, ROCK, N)).toBe(true);
    expect(beats(SCISSORS, PAPER, N)).toBe(true);
    expect(beats(SCISSORS, FIRE, N)).toBe(true);
    expect(beats(OSIRIS, SCISSORS, N)).toBe(true);
    expect(beats(OSIRIS, PAPER, N)).toBe(true);
    expect(beats(ROCK, OSIRIS, N)).toBe(true);
    expect(beats(ROCK, SCISSORS, N)).toBe(true);
  });

  it("does not let a move beat the moves that come after it", () => {
    expect(beats(ROCK, FIRE, N)).toBe(false);
    expect(beats(PAPER, OSIRIS, N)).toBe(false);
    expect(beats(OSIRIS, ROCK, N)).toBe(false);
  });

  it("has the expected beaten / beating lists", () => {
    expect(movesBeatenBy(ROCK, N)).toEqual([SCISSORS, OSIRIS]);
    expect(movesBeatenBy(OSIRIS, N)).toEqual([PAPER, SCISSORS]);
    expect(movesThatBeat(ROCK, N)).toEqual([FIRE, PAPER]);
    expect(movesThatBeat(OSIRIS, N)).toEqual([ROCK, FIRE]);
  });

  it("is nontransitive: Rock > Scissors > Fire > Rock", () => {
    expect(beats(ROCK, SCISSORS, N)).toBe(true);
    expect(beats(SCISSORS, FIRE, N)).toBe(true);
    expect(beats(FIRE, ROCK, N)).toBe(true);
  });
});

describe("properties for every valid move count", () => {
  const counts = [3, 5, 7, 9, 11, 15];

  it("is a tournament: for two different moves exactly one beats the other", () => {
    for (const count of counts) {
      for (let a = 0; a < count; a += 1) {
        expect(beats(a, a, count)).toBe(false);
        for (let b = 0; b < count; b += 1) {
          if (a === b) continue;
          expect(beats(a, b, count)).toBe(!beats(b, a, count));
        }
      }
    }
  });

  it("gives every move the same number of wins and losses", () => {
    for (const count of counts) {
      const k = (count - 1) / 2;
      for (let i = 0; i < count; i += 1) {
        expect(movesBeatenBy(i, count)).toHaveLength(k);
        expect(movesThatBeat(i, count)).toHaveLength(k);

        for (let j = 0; j < count; j += 1) {
          expect(beats(i, j, count)).toBe(movesBeatenBy(i, count).includes(j));
          expect(beats(i, j, count)).toBe(movesThatBeat(j, count).includes(i));
        }
      }
    }
  });

  it("always contains a nontransitive 3-cycle: 0 > k+1 > 1 > 0", () => {
    for (const count of counts) {
      const k = (count - 1) / 2;
      expect(beats(0, k + 1, count)).toBe(true);
      expect(beats(k + 1, 1, count)).toBe(true);
      expect(beats(1, 0, count)).toBe(true);
    }
  });

  it("changes the rules when the order of moves changes", () => {
    const indexOf = (moves: readonly { name: string }[], name: string) =>
      moves.findIndex((move) => move.name === name);

    const paper = indexOf(DEFAULT_MOVES, "Paper");
    const scissors = indexOf(DEFAULT_MOVES, "Scissors");
    expect(getRoundResult(paper, scissors, 3)).toBe("lose");

    const reordered = [DEFAULT_MOVES[0], DEFAULT_MOVES[2], DEFAULT_MOVES[1]];
    const newPaper = indexOf(reordered, "Paper");
    const newScissors = indexOf(reordered, "Scissors");
    expect(getRoundResult(newPaper, newScissors, 3)).toBe("win");
  });
});

describe("invalid arguments", () => {
  it("throws RangeError for an invalid move count", () => {
    for (const badCount of [0, 1, 2, 4, 6, 3.5, Number.NaN]) {
      expect(() => beats(0, 1, badCount)).toThrow(RangeError);
      expect(() => getRoundResult(0, 1, badCount)).toThrow(RangeError);
      expect(() => movesBeatenBy(0, badCount)).toThrow(RangeError);
      expect(() => movesThatBeat(0, badCount)).toThrow(RangeError);
    }
  });

  it("throws RangeError for out-of-range or non-integer indices", () => {
    for (const badIndex of [-1, 3, 1.5, 99, Number.NaN]) {
      expect(() => beats(badIndex, 0, 3)).toThrow(RangeError);
      expect(() => beats(0, badIndex, 3)).toThrow(RangeError);
      expect(() => getRoundResult(badIndex, 0, 3)).toThrow(RangeError);
      expect(() => getRoundResult(0, badIndex, 3)).toThrow(RangeError);
      expect(() => movesBeatenBy(badIndex, 3)).toThrow(RangeError);
      expect(() => movesThatBeat(badIndex, 3)).toThrow(RangeError);
    }
  });
});

describe("validateMoves", () => {
  const move = (id: string, name: string) => ({ id, name });

  it("accepts the default three moves", () => {
    expect(validateMoves(DEFAULT_MOVES)).toEqual({
      countError: null,
      nameErrors: {},
      valid: true,
    });
  });

  it("rejects an even number of moves", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", "Paper"),
      move("3", "Scissors"),
      move("4", "Fire"),
    ]);
    expect(result.valid).toBe(false);
    expect(result.countError).toContain("odd");
    expect(result.countError).toContain("4");
  });

  it("rejects fewer than three moves", () => {
    const result = validateMoves([move("1", "Rock")]);
    expect(result.valid).toBe(false);
    expect(result.countError).toContain("at least 3");
  });

  it("flags empty and whitespace-only names", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", "   "),
      move("3", ""),
    ]);
    expect(result.valid).toBe(false);
    expect(result.nameErrors["2"]).toContain("empty");
    expect(result.nameErrors["3"]).toContain("empty");
  });

  it("flags duplicate names case-insensitively and ignores surrounding spaces", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", " rock "),
      move("3", "Paper"),
    ]);
    expect(result.valid).toBe(false);
    expect(result.nameErrors["1"]).toBe("Names must be unique.");
    expect(result.nameErrors["2"]).toBe("Names must be unique.");
    expect(result.nameErrors["3"]).toBeUndefined();
  });

  it("flags names longer than MAX_NAME_LENGTH", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", "Paper"),
      move("3", "A".repeat(MAX_NAME_LENGTH + 1)),
    ]);
    expect(result.valid).toBe(false);
    expect(result.nameErrors["3"]).toContain("longer");
  });

  it("accepts a name of exactly MAX_NAME_LENGTH characters", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", "Paper"),
      move("3", "A".repeat(MAX_NAME_LENGTH)),
    ]);
    expect(result.valid).toBe(true);
  });

  it("accepts five uniquely named moves", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", "Fire"),
      move("3", "Paper"),
      move("4", "Osiris"),
      move("5", "Scissors"),
    ]);
    expect(result).toEqual({ countError: null, nameErrors: {}, valid: true });
  });

  it("reports count and name problems at the same time", () => {
    const result = validateMoves([
      move("1", "Rock"),
      move("2", ""),
      move("3", "Paper"),
      move("4", "Fire"),
    ]);
    expect(result.valid).toBe(false);
    expect(result.countError).not.toBeNull();
    expect(result.nameErrors["2"]).toBeDefined();
  });
});
