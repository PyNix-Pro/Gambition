"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { animateSelectionPulse, stopMotion } from "../motion/animations";
import { cn } from "../utils/cn";

export type MovePair = {
  moveNumber: number;
  white?: string;
  black?: string;
};

export type MoveSelection = {
  moveNumber: number;
  side: "white" | "black";
};

export type MoveTableProps = {
  caption?: string;
  moves: MovePair[];
  active?: MoveSelection;
  onSelect?: (selection: MoveSelection) => void;
  reducedMotion?: boolean;
  className?: string;
};

export function MoveTable({
  caption = "Move list",
  moves,
  active,
  onSelect,
  reducedMotion,
  className,
}: MoveTableProps) {
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!active) return undefined;
    const motion = animateSelectionPulse(activeButtonRef.current, { reducedMotion });
    return () => stopMotion(motion);
  }, [active?.moveNumber, active?.side, reducedMotion, active]);

  const flatMoves: MoveSelection[] = [];
  for (const row of moves) {
    if (row.white) flatMoves.push({ moveNumber: row.moveNumber, side: "white" });
    if (row.black) flatMoves.push({ moveNumber: row.moveNumber, side: "black" });
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: MoveSelection) => {
    if (!onSelect) return;
    const index = flatMoves.findIndex(
      (item) => item.moveNumber === current.moveNumber && item.side === current.side,
    );
    if (index === -1) return;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = flatMoves[index + 1];
      if (next) onSelect(next);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const prev = flatMoves[index - 1];
      if (prev) onSelect(prev);
    }
  };

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-[var(--radius-structural)] border border-border bg-bg-raised",
        className,
      )}
    >
      <table className="w-full border-collapse text-left">
        <caption className="font-mono-tabular border-b border-border px-3 py-2 text-left text-[11px] font-medium tracking-[0.08em] text-text-muted uppercase">
          {caption}
        </caption>
        <thead>
          <tr className="font-mono-tabular border-b border-border text-[11px] text-text-muted uppercase">
            <th scope="col" className="w-12 px-3 py-2 font-normal">
              No.
            </th>
            <th scope="col" className="px-3 py-2 font-normal">
              White
            </th>
            <th scope="col" className="px-3 py-2 font-normal">
              Black
            </th>
          </tr>
        </thead>
        <tbody className="font-mono-tabular text-sm">
          {moves.map((row) => {
            const isWhiteActive = active?.moveNumber === row.moveNumber && active.side === "white";
            const isBlackActive = active?.moveNumber === row.moveNumber && active.side === "black";

            return (
              <tr key={row.moveNumber} className="border-b border-border last:border-b-0">
                <th
                  scope="row"
                  className="px-3 py-1.5 text-xs font-normal text-text-muted select-none"
                >
                  {row.moveNumber}.
                </th>
                <td className="p-0.5">
                  {row.white ? (
                    <button
                      ref={isWhiteActive ? activeButtonRef : undefined}
                      type="button"
                      onClick={() => onSelect?.({ moveNumber: row.moveNumber, side: "white" })}
                      onKeyDown={(e) =>
                        handleKeyDown(e, { moveNumber: row.moveNumber, side: "white" })
                      }
                      aria-current={isWhiteActive ? "step" : undefined}
                      className={cn(
                        "flex min-h-[36px] w-full items-center rounded-[var(--radius-structural)] border-l-2 px-2.5 text-left transition-colors duration-[var(--duration-control)]",
                        isWhiteActive
                          ? "border-l-accent bg-action text-action-fg"
                          : "border-l-transparent text-text hover:bg-bg-sunken",
                      )}
                    >
                      {row.white}
                    </button>
                  ) : null}
                </td>
                <td className="p-0.5">
                  {row.black ? (
                    <button
                      ref={isBlackActive ? activeButtonRef : undefined}
                      type="button"
                      onClick={() => onSelect?.({ moveNumber: row.moveNumber, side: "black" })}
                      onKeyDown={(e) =>
                        handleKeyDown(e, { moveNumber: row.moveNumber, side: "black" })
                      }
                      aria-current={isBlackActive ? "step" : undefined}
                      className={cn(
                        "flex min-h-[36px] w-full items-center rounded-[var(--radius-structural)] border-l-2 px-2.5 text-left transition-colors duration-[var(--duration-control)]",
                        isBlackActive
                          ? "border-l-accent bg-action text-action-fg"
                          : "border-l-transparent text-text hover:bg-bg-sunken",
                      )}
                    >
                      {row.black}
                    </button>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
