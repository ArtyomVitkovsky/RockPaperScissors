import type { CSSProperties, ReactNode } from "react";
import bgImage from "../resources/bg-image.jpg";

interface MoveCardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}

export function MoveCard({
  children,
  className = "",
  style,
  onClick,
}: MoveCardProps) {
  return (
    <div
      style={{ "--bg-image": `url(${bgImage})`, ...style } as CSSProperties}
      onClick={onClick}
      className={`relative overflow-hidden rounded-lg p-2 bg-white w-36 h-48 border-3 border-solid cursor-pointer ${className}`}
    >
      <div className="absolute inset-0 bg-cover bg-center bg-(image:--bg-image) opacity-70" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
