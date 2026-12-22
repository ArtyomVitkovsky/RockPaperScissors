import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Move } from "../game/types";
import type { RoundState } from "../hooks/useGameRound";
import { DraggableCard } from "../moveCard/draggableCard";
import { MoveCard } from "../moveCard/moveCard";

interface UserMovesProps {
  moves: Move[];
  round: RoundState;
  onChoose: (moveId: string) => void;
}

export function UserMoves({ moves, round, onChoose }: UserMovesProps) {
  const placedMoveId =
    round.phase === "revealed" ? round.playerMoveId : undefined;
  const placedMove = moves.find((move) => move.id === placedMoveId);
  const isChoosing = round.phase === "choosing";

  const dropZoneRef = useRef<HTMLDivElement>(null);
  const [isOverDropZone, setIsOverDropZone] = useState<boolean>(false);

  const handRef = useRef<HTMLDivElement>(null);
  const handScrollRef = useRef(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (draggingId === null && handRef.current) {
      handRef.current.scrollLeft = handScrollRef.current;
    }
  }, [draggingId]);

  useEffect(() => {
    const hand = handRef.current;
    if (!hand) return;

    function handleWheel(event: WheelEvent) {
      if (hand!.scrollWidth <= hand!.clientWidth) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? hand!.clientHeight
            : 1;

      hand!.scrollLeft += event.deltaY * unit;
      event.preventDefault();
    }

    hand.addEventListener("wheel", handleWheel, { passive: false });
    return () => hand.removeEventListener("wheel", handleWheel);
  }, []);

  function isPointInDropZone(x: number, y: number) {
    const rect = dropZoneRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
    );
  }

  return (
    <div>
      <div className="flex flex-col justify-center items-center">
        <div className="relative h-48 w-36">
          <div
            ref={dropZoneRef}
            className={`absolute inset-0 rounded-lg border-dashed transition-colors ${
              isOverDropZone && !placedMove
                ? "border-mauve-600 border-6"
                : "border-mauve-400 border-3"
            }`}
          ></div>
          {placedMove && (
            <MoveCard className="pointer-events-none absolute inset-0 z-10 border-mauve-600 duration-300">
              <div className="text-black text-center truncate text-ellipsis pb-2 select-none">
                {placedMove.name}
              </div>
              <div className="text-center text-7xl select-none">
                {placedMove.emoji}
              </div>
            </MoveCard>
          )}
        </div>
        <div
          ref={handRef}
          className={`w-full rounded-xl pt-4 pb-10 -mb-10 ${
            draggingId !== null
              ? "overflow-visible"
              : "overflow-x-auto overflow-y-clip"
          }`}
        >
          <div
            className="flex w-max mx-auto items-end -space-x-6"
            style={
              draggingId !== null
                ? { transform: `translateX(${-handScrollRef.current}px)` }
                : undefined
            }
          >
            {moves
              .filter((move) => move.id !== placedMoveId)
              .map((move, index, array) => (
                <DraggableCard
                  key={move.id}
                  style={
                    {
                      "--total": array.length,
                      "--index": index,
                    } as React.CSSProperties
                  }
                  className={`z-[calc(var(--total)-var(--index))] duration-300 transition-transform border-mauve-300 translate-y-6 hover:-translate-y-4 hover:z-[var(--total)] active:bg-mauve-200`}
                  onClick={() => onChoose(move.id)}
                  onDragStart={() => {
                    setIsOverDropZone(false);
                    handScrollRef.current = handRef.current?.scrollLeft ?? 0;
                    setDraggingId(move.id);
                  }}
                  onDrag={(x, y) =>
                    setIsOverDropZone(isChoosing && isPointInDropZone(x, y))
                  }
                  onDragEnd={(x, y) => {
                    setIsOverDropZone(false);
                    setDraggingId(null);
                    if (isChoosing && isPointInDropZone(x, y)) {
                      onChoose(move.id);
                    }
                  }}
                >
                  <div className="text-black text-center truncate text-ellipsis pb-2 select-none">
                    {move.name}
                  </div>
                  <div className="text-center text-7xl select-none">
                    {move.emoji}
                  </div>
                </DraggableCard>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
