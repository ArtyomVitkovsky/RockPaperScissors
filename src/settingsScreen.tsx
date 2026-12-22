import { useState } from "react";
import type { Move } from "./game/types";
import { MoveCard } from "./moveCard/moveCard";
import {
  MIN_MOVES,
  isValidMoveCount,
  movesBeatenBy,
  validateMoves,
} from "./game/rules";
import {
  addGeneratedMove,
  removeMove,
  renameMove,
  reorderMoves,
  trimNames,
} from "./game/draft";

interface SettingsScreenProps {
  moves: Move[];
  onApply: (moves: Move[]) => void;
  onCancel: () => void;
}

export function SettingsScreen({
  moves,
  onApply,
  onCancel,
}: SettingsScreenProps) {
  const [draftMoves, setDraftMoves] = useState<Move[]>(() =>
    moves.map((move) => ({ ...move })),
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [addError, setAddError] = useState<string | null>(null);
  const [hoveredBeatenId, setHoveredBeatenId] = useState<{cardId: string, beaterId: string} | null>(null);

  const count = draftMoves.length;
  const validation = validateMoves(draftMoves);
  const rulesValid = isValidMoveCount(count);

  return (
    <div className="flex h-dvh w-full justify-center p-2">
      <div className="bg-white h-full w-3/4 p-2 text-black border-solid rounded border-4 border-mauve-400 flex flex-col gap-2">
        <h1 className="text-2xl font-bold">SETTINGS</h1>
        <div className="flex flex-col space-y-2 flex-1 min-h-0 overflow-y-auto pr-1">
          {draftMoves.map((move, index) => {
            const nameError = validation.nameErrors[move.id];
            const isDragging = draggingId === move.id;
            const isDropTarget = dragOverId === move.id && !isDragging;
            const beatenMoves = rulesValid ? movesBeatenBy(index, count) : [];
            const hoveredBeatenIndex = beatenMoves.findIndex(
              (beatenMove) => draftMoves[beatenMove].id === hoveredBeatenId?.cardId && move.id === hoveredBeatenId?.beaterId,
            );

            return (
              <div
                key={move.id}
                onDragOver={(event) => {
                  if (!draggingId) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  setDragOverId((current) =>
                    current === move.id ? current : move.id,
                  );
                }}
                onDragLeave={() =>
                  setDragOverId((current) =>
                    current === move.id ? null : current,
                  )
                }
                onDrop={(event) => {
                  event.preventDefault();
                  const fromId =
                    event.dataTransfer.getData("text/plain") || draggingId;
                  setDraggingId(null);
                  setDragOverId(null);
                  if (fromId) {
                    setDraftMoves((current) =>
                      reorderMoves(current, fromId, move.id),
                    );
                  }
                }}
                className={`flex flex-row items-center space-x-2 justify-center rounded ${
                  isDragging ? "opacity-50" : isDropTarget ? "bg-mauve-100" : ""
                }`}
              >
                <div className="flex flex-col items-center">
                  <MoveCard
                    className={`shrink-0 ${
                      nameError ? "border-red-500" : "border-mauve-400"
                    }`}
                  >
                    <input
                      value={move.name}
                      placeholder="Move name"
                      onChange={(event) =>
                        setDraftMoves((current) =>
                          renameMove(current, move.id, event.target.value),
                        )
                      }
                      className="w-full min-w-0 bg-transparent text-center outline-none border-b border-transparent focus:border-mauve-400 pb-2"
                    />
                    <div
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", move.id);
                        setDraggingId(move.id);
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setDragOverId(null);
                      }}
                      title="Drag to reorder"
                      className="text-center text-7xl cursor-grab active:cursor-grabbing select-none"
                    >
                      {move.emoji}
                    </div>
                  </MoveCard>
                  {nameError && (
                    <div className="text-sm text-red-600 text-center max-w-36">
                      {nameError}
                    </div>
                  )}
                </div>
                <div className="flex flex-row items-center gap-1">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                  <button
                    type="button"
                    disabled={count <= MIN_MOVES}
                    onClick={() =>
                      setDraftMoves((current) => removeMove(current, move.id))
                    }
                    title={
                      count <= MIN_MOVES
                        ? "At least 3 moves are required"
                        : "Remove move"
                    }
                    className="disabled:opacity-30 disabled:pointer-events-none hover:text-mauve-600"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="size-4"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18 18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div className="flex flex-1 min-w-0 flex-row items-center">
                  <div
                    className="flex flex-row items-center -space-x-6"
                    onMouseOver={(event) => {
                      const card = (event.target as HTMLElement).closest(
                        "[data-beaten-id]",
                      );
                      const cardId = card?.getAttribute("data-beaten-id");
                      const beaterId = card?.getAttribute("data-beater-id");
                      if (cardId && beaterId) {
                        setHoveredBeatenId({ cardId, beaterId });
                      }
                    }}
                    onMouseLeave={() =>
                      setHoveredBeatenId((current) =>
                        beatenMoves.some(
                          (beatenMove) =>
                            draftMoves[beatenMove].id === current?.cardId && move.id === current?.beaterId,
                        )
                          ? null
                          : current,
                      )
                    }
                  >
                    {beatenMoves.map((beatenMove, position) => {
                      const beaten = draftMoves[beatenMove];
                      const isHovered = position === hoveredBeatenIndex;
                      const shift =
                        hoveredBeatenIndex === -1 || isHovered
                          ? ""
                          : position > hoveredBeatenIndex
                            ? "translate-x-8"
                            : "-translate-x-8";

                      return (
                        <div
                          key={beaten.id}
                          data-beaten-id={beaten.id}
                          data-beater-id={move.id}
                          className={`shrink-0 transition-all duration-200 ${shift} ${
                            isHovered ? "z-10" : ""
                          }`}
                        >
                          <MoveCard className="border-mauve-400">
                            <div className="text-black text-center truncate text-ellipsis pb-2 select-none">
                              {beaten.name}
                            </div>
                            <div className="text-center text-7xl select-none">
                              {beaten.emoji}
                            </div>
                          </MoveCard>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {validation.countError && (
          <div className="text-sm text-red-600 text-center">
            {validation.countError}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            try {
              setDraftMoves(addGeneratedMove(draftMoves));
              setAddError(null);
            } catch (error) {
              setAddError(
                error instanceof Error
                  ? error.message
                  : "Could not generate a move name.",
              );
            }
          }}
          className="w-full bg-white text-black border-solid rounded border-2 border-mauve-400 p-2 hover:bg-mauve-100"
        >
          + Add
        </button>
        {addError && (
          <div className="text-sm text-red-600 text-center">{addError}</div>
        )}

        <div className="flex flex-row space-x-6 justify-center">
          <button
            type="button"
            className="text-white bg-mauve-500 py-1 px-10 hover:bg-mauve-400 disabled:pointer-events-none disabled:opacity-50"
            disabled={!validation.valid}
            onClick={() => {
              onApply(trimNames(draftMoves));
            }}
          >
            Apply
          </button>
          <button
            type="button"
            className="text-white bg-mauve-500 py-1 px-10 hover:bg-mauve-400"
            onClick={() => {
              onCancel();
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
