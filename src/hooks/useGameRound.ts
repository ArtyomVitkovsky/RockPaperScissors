import { useCallback, useEffect, useState } from "react";
import { ComputerCommitment } from "../game/commitment";
import { randomInt } from "../game/random";
import { getRoundResult, isValidMoveCount } from "../game/rules";
import type { Move, RoundResult } from "../game/types";
import { useRef } from "react";

export type RoundState =
  | { phase: "committing" }
  | { phase: "choosing"; hmacHex: string }
  | {
      phase: "revealed";
      hmacHex: string;
      playerMoveId: string;
      computerMove: Move;
      keyHex: string;
      result: RoundResult;
    };

export function useGameRound(moves: Move[], roundNumber: number) {
  const [round, setRound] = useState<RoundState>({ phase: "committing" });
  const secretRef = useRef<ComputerCommitment | null>(null);

  useEffect(() => {
    let cancelled = false;
    secretRef.current = null;
    setRound({ phase: "committing" });

    async function commit() {
      if (!isValidMoveCount(moves.length)) return;
      const computerMove = moves[randomInt(moves.length)];
      const commitment = await ComputerCommitment.create(computerMove);
      if (cancelled) return;

      secretRef.current = commitment;
      setRound({ phase: "choosing", hmacHex: commitment.hmacHex });
    }

    void commit();
    return () => {
      cancelled = true;
    };
  }, [moves, roundNumber]);

  const chooseMove = useCallback(
    (playerMoveId: string) => {
      setRound((current) => {
        const commitment = secretRef.current;
        if (current.phase !== "choosing" || !commitment) return current;

        const count = moves.length;
        const playerIndex = moves.findIndex((m) => m.id === playerMoveId);
        const { keyHex, move, hmacHex } = commitment.reveal();
        const computerIndex = moves.findIndex((m) => m.id === move.id);
        if (
          playerIndex === -1 ||
          computerIndex === -1 ||
          !isValidMoveCount(count)
        )
          return current;

        return {
          phase: "revealed",
          hmacHex,
          playerMoveId,
          computerMove: move,
          keyHex,
          result: getRoundResult(playerIndex, computerIndex, count),
        };
      });
    },
    [moves],
  );

  return { round, chooseMove };
}
