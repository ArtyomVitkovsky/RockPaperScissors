import { RoundState } from "../hooks/useGameRound";

const RESULT_TEXT = {
  win: "You win!",
  lose: "Computer wins",
  draw: "Draw",
} as const;

export function MovesResults({
  round,
  onNextRound,
}: {
  round: RoundState;
  onNextRound: () => void;
}) {
  const isRevealed = round.phase === "revealed";

  return (
    /* 1. Затемнённый фон */
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs transition-opacity duration-300 ${
        isRevealed
          ? "opacity-100 delay-1000 pointer-events-auto" // Появляется с задержкой 1с и принимает клики
          : "opacity-0 pointer-events-none"              // Исчезает сразу и пропускает клики к картам
      }`}
    >
      {/* 2. Окно модалки */}
      <div
        className={`border-solid border-4 border-mauve-400 rounded-lg bg-white p-6 max-w-md w-full mx-4 transition-all duration-300 ease-out ${
          isRevealed
            ? "translate-y-0 scale-100 opacity-100 delay-1000"
            : "translate-y-8 scale-95 opacity-0"
        }`}
      >
        {isRevealed && (
          <div className="flex flex-col items-center gap-2">
            <div
              className={`text-5xl pb-6 font-bold ${
                round.result === "win"
                  ? "text-green-600"
                  : round.result === "draw"
                  ? "text-amber-500"
                  : "text-red-600"
              }`}
            >
              {RESULT_TEXT[round.result]}
            </div>
            <div className="text-xs break-all text-black">
              key: {round.keyHex}
            </div>
            <div className="text-xs break-all text-black">
              hmac: {round.hmacHex}
            </div>
            <button
              onClick={onNextRound}
              className="mt-4 rounded-md bg-mauve-800 px-4 py-2 text-white cursor-pointer hover:opacity-90"
            >
              Next round
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
