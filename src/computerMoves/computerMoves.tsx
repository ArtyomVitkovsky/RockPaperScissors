import { RoundState } from "../hooks/useGameRound";
import closedHandImg from "../resources/hands/closedHand.png";
import openedHandImg from "../resources/hands/openHand.png";
import { MoveCard } from "../moveCard/moveCard";

export function ComputerMoves({ round }: { round: RoundState }) {
  const revealed = round.phase === "revealed";
  const choosing = round.phase === "choosing";

  return (
    <div>
      <div className="relative flex flex-col items-center">
        <img
          src={revealed ? openedHandImg : closedHandImg}
          alt="computer hand"
          className="w-48 rotate-z-180 -translate-y-1/6"
        />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 transition-transform duration-300 ease-out ${
            revealed
              ? "translate-y-1/3 opacity-100"
              : choosing
                ? "-translate-y-1/4 opacity-100 -rotate-y-180"
                : "-translate-y-1/4 opacity-0"
          }`}
        >
          <MoveCard className="border-mauve-600">
            {choosing ? (
              <div className="rotate-y-180 text-black text-center break-all text-ellipsis pb-2 select-none text-xl">
                {round.hmacHex}
              </div>
            ) : (
              <>
                <div className="text-black text-center truncate text-ellipsis pb-2 select-none text-xl">
                  {revealed ? round.computerMove.name : ""}
                </div>
                <div className="text-center text-7xl select-none">
                  {revealed ? round.computerMove.emoji : ""}
                </div>
              </>
            )}
          </MoveCard>
        </div>
      </div>
    </div>
  );
}
