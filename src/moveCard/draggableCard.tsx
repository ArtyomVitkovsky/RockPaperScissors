import { useRef, useState, type ReactNode } from "react";
import { MoveCard } from "./moveCard";

interface DraggableCardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
  onClick?: () => void;
  onDragStart?: (x: number, y: number) => void;
  onDrag?: (x: number, y: number) => void;
  onDragEnd?: (x: number, y: number) => void;
}

export function DraggableCard({
  children,
  className,
  style,
  onClick,
  onDragStart,
  onDrag,
  onDragEnd,
}: DraggableCardProps) {
  const dragRef = useRef<{
    pointer: { x: number; y: number };
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    suppressClickRef.current = false;
    dragRef.current = {
      pointer: { x: event.clientX, y: event.clientY },
      moved: false,
    };
    setIsDragging(true);
    onDragStart?.(event.clientX, event.clientY);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    const nextOffset = {
      x: event.clientX - drag.pointer.x,
      y: event.clientY - drag.pointer.y,
    };
    if (!drag.moved && Math.hypot(nextOffset.x, nextOffset.y) > 4) {
      drag.moved = true;
    }
    setOffset(nextOffset);
    onDrag?.(event.clientX, event.clientY);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    suppressClickRef.current = drag.moved;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onDragEnd?.(event.clientX, event.clientY);
    setIsDragging(false);
    setOffset({ x: 0, y: 0 });
  }

  function handleClick() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    onClick?.();
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      className={`touch-none select-none ${isDragging ? "relative z-5000 cursor-grabbing" : ""}`}
    >
      <MoveCard
        className={className}
        style={{ ...style, transition: isDragging ? "none" : undefined }}
        onClick={handleClick}
      >
        {children}
      </MoveCard>
    </div>
  );
}
