import type { CSSProperties, ReactNode } from "react";

export function NightOnly({ delay, children }: { delay: number; children?: ReactNode }) {
  return (
    <g className="n-only" style={{ "--d": `${delay}s` } as CSSProperties}>
      {children}
    </g>
  );
}

export function DayOnly({ children }: { children?: ReactNode }) {
  return <g className="d-only">{children}</g>;
}
