import { describe, expect, it } from "vitest";
import {
  addGeneratedMove,
  removeMove,
  renameMove,
  reorderMoves,
  trimNames,
} from "./draft";
import { ALL_GENERATED_NAMES } from "./names";
import { DEFAULT_MOVES, MIN_MOVES, validateMoves } from "./rules";
import type { Move } from "./types";

const defaults = (): Move[] => DEFAULT_MOVES.map((move) => ({ ...move }));

describe("addGeneratedMove", () => {
  it("appends a move with a fresh id, a generated title and an emoji", () => {
    const moves = defaults();
    const next = addGeneratedMove(moves);

    expect(next).toHaveLength(moves.length + 1);
    expect(next.slice(0, moves.length)).toEqual(moves);

    const added = next[next.length - 1];
    expect(added.id).not.toBe("");
    expect(added.emoji).not.toBe("");
    expect(added.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(moves.map((move) => move.name.toLowerCase())).not.toContain(
      added.name.toLowerCase(),
    );
  });

  it("does not mutate the original array or its moves", () => {
    const moves = defaults();
    const snapshot = structuredClone(moves);
    addGeneratedMove(moves);
    expect(moves).toEqual(snapshot);
  });

  it("keeps ids unique when adding several moves in a row", () => {
    let moves = defaults();
    for (let i = 0; i < 20; i += 1) {
      moves = addGeneratedMove(moves);
    }

    expect(moves).toHaveLength(MIN_MOVES + 20);
    expect(new Set(moves.map((move) => move.id)).size).toBe(moves.length);
    expect(new Set(moves.map((move) => move.name)).size).toBe(moves.length);

    const addedNouns = moves
      .slice(MIN_MOVES)
      .map((move) => move.name.split(" ")[1].toLowerCase());
    expect(new Set(addedNouns).size).toBe(20);
  });

  it("throws when every generated name is already used", () => {
    const moves: Move[] = ALL_GENERATED_NAMES.map((name, index) => ({
      id: `id-${index}`,
      name,
      emoji: "✨",
    }));

    expect(() => addGeneratedMove(moves)).toThrow(/already in use/);
  });
});

describe("removeMove", () => {
  it("removes an existing move while there are more than MIN_MOVES", () => {
    const moves = addGeneratedMove(addGeneratedMove(defaults()));
    const target = moves[1];

    const next = removeMove(moves, target.id);
    expect(next).toHaveLength(moves.length - 1);
    expect(next.some((move) => move.id === target.id)).toBe(false);
    expect(moves).toHaveLength(MIN_MOVES + 2);
  });

  it("does nothing when only MIN_MOVES moves remain", () => {
    const moves = defaults();
    expect(removeMove(moves, moves[0].id)).toBe(moves);
  });

  it("returns the same array for an unknown id", () => {
    const moves = addGeneratedMove(defaults());
    const next = removeMove(moves, "missing-id");
    expect(next).toHaveLength(moves.length);
    expect(next.map((move) => move.id)).toEqual(moves.map((move) => move.id));
  });
});

describe("renameMove", () => {
  it("renames only the matching move and keeps its id and emoji", () => {
    const moves = defaults();
    const target = moves[1];

    const next = renameMove(moves, target.id, "  New Title  ");
    expect(next[1]).toEqual({ ...target, name: "  New Title  " });
    expect(next[0]).toBe(moves[0]);
    expect(next[2]).toBe(moves[2]);
  });

  it("ignores an unknown id", () => {
    const moves = defaults();
    const next = renameMove(moves, "missing-id", "X");
    expect(next).toEqual(moves);
  });
});

describe("reorderMoves", () => {
  const ids = (moves: Move[]) => moves.map((move) => move.id);

  it("moves an earlier item after a later one", () => {
    const moves = defaults();
    const next = reorderMoves(moves, "rock", "scissors");
    expect(ids(next)).toEqual(["paper", "scissors", "rock"]);
    expect(ids(moves)).toEqual(["rock", "paper", "scissors"]);
  });

  it("moves a later item before an earlier one", () => {
    const moves = defaults();
    const next = reorderMoves(moves, "scissors", "rock");
    expect(ids(next)).toEqual(["scissors", "rock", "paper"]);
  });

  it("swaps adjacent items", () => {
    const moves = defaults();
    expect(ids(reorderMoves(moves, "rock", "paper"))).toEqual([
      "paper",
      "rock",
      "scissors",
    ]);
    expect(ids(reorderMoves(moves, "paper", "rock"))).toEqual([
      "paper",
      "rock",
      "scissors",
    ]);
  });

  it("does nothing for the same id or an unknown id", () => {
    const moves = defaults();
    expect(reorderMoves(moves, "rock", "rock")).toBe(moves);
    expect(reorderMoves(moves, "rock", "missing")).toBe(moves);
    expect(reorderMoves(moves, "missing", "rock")).toBe(moves);
  });
});

describe("trimNames", () => {
  it("trims names without mutating the source", () => {
    const moves = renameMove(defaults(), "paper", "   Paper  ");
    const next = trimNames(moves);

    expect(next.map((move) => move.name)).toEqual(["Rock", "Paper", "Scissors"]);
    expect(moves[1].name).toBe("   Paper  ");
  });
});

describe("settings draft workflow", () => {
  it("supports adding two generated moves, reordering and applying a valid draft", () => {
    let draft = defaults();
    draft = addGeneratedMove(addGeneratedMove(draft));
    expect(draft).toHaveLength(5);

    const lastId = draft[4].id;
    draft = reorderMoves(draft, lastId, draft[0].id);
    draft = trimNames(draft);

    expect(validateMoves(draft)).toEqual({
      countError: null,
      nameErrors: {},
      valid: true,
    });
  });

  it("flags the draft after a single added move because the count becomes even", () => {
    const draft = addGeneratedMove(defaults());
    const validation = validateMoves(draft);

    expect(draft).toHaveLength(4);
    expect(validation.valid).toBe(false);
    expect(validation.countError).toContain("odd");
  });
});
