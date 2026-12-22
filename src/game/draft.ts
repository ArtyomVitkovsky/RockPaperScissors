import type { Move } from "./types";
import { generateMoveName } from "./names";
import { MIN_MOVES } from "./rules";

export function addGeneratedMove(moves: Move[]): Move[] {
  const { name, emoji } = generateMoveName(moves.map((move) => move.name));
  return [...moves, { id: crypto.randomUUID(), name, emoji }];
}

export function removeMove(moves: Move[], id: string): Move[] {
  if (moves.length <= MIN_MOVES) return moves;
  return moves.filter((move) => move.id !== id);
}

export function renameMove(moves: Move[], id: string, name: string): Move[] {
  return moves.map((move) => (move.id === id ? { ...move, name } : move));
}

export function reorderMoves(
  moves: Move[],
  fromId: string,
  toId: string,
): Move[] {
  const from = moves.findIndex((move) => move.id === fromId);
  const to = moves.findIndex((move) => move.id === toId);
  if (from === -1 || to === -1 || from === to) return moves;

  const next = moves.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function trimNames(moves: Move[]): Move[] {
  return moves.map((move) => ({ ...move, name: move.name.trim() }));
}
