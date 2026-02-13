"use client";

import { motion } from "framer-motion";
import type { PieceShape } from "@/lib/gameLogic";
import { cn } from "@/lib/utils";

const BLOCK_GAP = 2;
const BLOCK_SIZE = 28;

/** Static version of CurrentPiece (same UI, no useDraggable). Used for SSR so server and client HTML match. */
type CurrentPieceStaticProps = {
  piece: PieceShape;
  onRotate: () => void;
  disabled?: boolean;
};

export function CurrentPieceStatic({ piece, onRotate, disabled }: CurrentPieceStaticProps) {
  const rows = piece.length;
  const cols = piece[0]?.length ?? 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        className="inline-block"
        whileHover={!disabled ? { scale: 1.02 } : undefined}
        whileTap={!disabled ? { scale: 0.98 } : undefined}
      >
        <div
          className={cn(
            "cursor-default rounded-xl bg-slate-600/80 p-2 shadow-inner transition-shadow duration-200",
            disabled && "cursor-not-allowed opacity-60"
          )}
          style={{
            width: `calc(${cols} * (var(--block-size, ${BLOCK_SIZE}px) + ${BLOCK_GAP}px) + 16px)`,
            height: `calc(${rows} * (var(--block-size, ${BLOCK_SIZE}px) + ${BLOCK_GAP}px) + 16px)`,
          }}
        >
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${cols}, var(--block-size, ${BLOCK_SIZE}px))`,
              gridTemplateRows: `repeat(${rows}, var(--block-size, ${BLOCK_SIZE}px))`,
              gap: BLOCK_GAP,
            }}
          >
            {piece.map((row, ri) =>
              row.map((cell, ci) =>
                cell ? (
                  <div
                    key={`${ri}-${ci}`}
                    className="aspect-square rounded bg-violet-400 shadow-inner"
                    style={{
                      width: `var(--block-size, ${BLOCK_SIZE}px)`,
                      height: `var(--block-size, ${BLOCK_SIZE}px)`,
                      minWidth: 0,
                      minHeight: 0,
                    }}
                  />
                ) : (
                  <div
                    key={`${ri}-${ci}`}
                    className="aspect-square opacity-0"
                    style={{
                      width: `var(--block-size, ${BLOCK_SIZE}px)`,
                      height: `var(--block-size, ${BLOCK_SIZE}px)`,
                      minWidth: 0,
                      minHeight: 0,
                    }}
                  />
                )
              )
            )}
          </div>
        </div>
      </motion.div>
      <motion.button
        type="button"
        disabled={disabled}
        onClick={onRotate}
        className={cn(
          "min-h-[40px] touch-manipulation rounded-lg bg-slate-600 px-3 py-2 text-sm font-medium text-slate-200 shadow transition-[box-shadow,background-color] duration-200 hover:bg-slate-500 hover:shadow-md disabled:opacity-50 active:bg-slate-400"
        )}
        whileHover={!disabled ? { scale: 1.04 } : undefined}
        whileTap={!disabled ? { scale: 0.96 } : undefined}
        transition={{ type: "tween", duration: 0.15 }}
      >
        Rotate
      </motion.button>
    </div>
  );
}
