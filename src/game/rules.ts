import type { Move, RoundResult } from "./types";

export const MIN_MOVES = 3;
export const MAX_NAME_LENGTH = 24;

export const DEFAULT_MOVES: readonly Move[] = [
  { id: "rock", name: "Rock", emoji: "🪨" },
  { id: "paper", name: "Paper", emoji: "📄" },
  { id: "scissors", name: "Scissors", emoji: "✂️" },
];

export function isValidMoveCount(count: number): boolean {
  return Number.isInteger(count) && count >= MIN_MOVES && count % 2 === 1;
}

function assertValidCount(count: number): void {
  if (!isValidMoveCount(count)) {
    throw new RangeError(
      `Move count must be an odd integer >= ${MIN_MOVES}, received ${count}`,
    );
  }
}

function assertValidIndex(index: number, count: number): void {
  if (!Number.isInteger(index) || index < 0 || index >= count) {
    throw new RangeError(`Move index ${index} is out of bounds for ${count} moves`);
  }
}

export function beats(a: number, b: number, count: number): boolean {
  assertValidCount(count);
  assertValidIndex(a, count);
  assertValidIndex(b, count);

  if (a === b) return false;

  const distance = (((a - b) % count) + count) % count;
  return distance >= 1 && distance <= (count - 1) / 2;
}

export function getRoundResult(
  playerIndex: number,
  computerIndex: number,
  count: number,
): RoundResult {
  assertValidCount(count);
  assertValidIndex(playerIndex, count);
  assertValidIndex(computerIndex, count);

  if (playerIndex === computerIndex) return "draw";
  return beats(playerIndex, computerIndex, count) ? "win" : "lose";
}

export function movesBeatenBy(index: number, count: number): number[] {
  assertValidCount(count);
  assertValidIndex(index, count);

  const k = (count - 1) / 2;
  return Array.from(
    { length: k },
    (_, step) => (index - (step + 1) + count * k) % count,
  ).sort((x, y) => x - y);
}

export function movesThatBeat(index: number, count: number): number[] {
  assertValidCount(count);
  assertValidIndex(index, count);

  const k = (count - 1) / 2;
  return Array.from({ length: k }, (_, step) => (index + step + 1) % count).sort(
    (x, y) => x - y,
  );
}

export interface MoveValidation {
  countError: string | null;
  nameErrors: Record<string, string>;
  valid: boolean;
}

export function validateMoves(
  moves: readonly Pick<Move, "id" | "name">[],
): MoveValidation {
  const count = moves.length;
  const countError =
    count < MIN_MOVES || count % 2 === 0
      ? `Move count must be odd and at least ${MIN_MOVES} — you have ${count}.`
      : null;

  const nameErrors: Record<string, string> = {};
  const firstOwner = new Map<string, string>();

  for (const move of moves) {
    const trimmed = move.name.trim();
    const key = trimmed.toLowerCase();

    if (key === "") {
      nameErrors[move.id] = "Name can't be empty.";
      continue;
    }
    if (trimmed.length > MAX_NAME_LENGTH) {
      nameErrors[move.id] = `Name can't be longer than ${MAX_NAME_LENGTH} characters.`;
      continue;
    }

    const ownerId = firstOwner.get(key);
    if (ownerId !== undefined) {
      nameErrors[move.id] = "Names must be unique.";
      nameErrors[ownerId] = "Names must be unique.";
    } else {
      firstOwner.set(key, move.id);
    }
  }

  return {
    countError,
    nameErrors,
    valid: countError === null && Object.keys(nameErrors).length === 0,
  };
}
