"use client";

import { motion } from "framer-motion";
import type { PieceShape } from "@/lib/gameLogic";

const BLOCK_GAP = 2;
const BLOCK_SIZE = 20;

type NextPieceProps = {
  piece: PieceShape;
  /** Optional label above the piece (e.g. "Next", "After"). Omit for no label. */
  label?: string;
};

export function NextPiece({ piece, label }: NextPieceProps) {
  const rows = piece.length;
  const cols = piece[0]?.length ?? 0;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="min-h-[1.25rem] flex items-center justify-center">
        {label ? (
          <p className="font-medium tracking-wide text-slate-400" style={{ fontSize: "0.875rem" }}>{label}</p>
        ) : null}
      </div>
      <motion.div
        className="rounded-xl bg-slate-600/80 p-2 shadow-inner transition-shadow duration-200"
        style={{
          width: `calc(${cols} * (var(--block-size-next, ${BLOCK_SIZE}px) + ${BLOCK_GAP}px) + 12px)`,
          height: `calc(${rows} * (var(--block-size-next, ${BLOCK_SIZE}px) + ${BLOCK_GAP}px) + 12px)`,
        }}
        key={`${rows}-${cols}`}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, var(--block-size-next, ${BLOCK_SIZE}px))`,
            gridTemplateRows: `repeat(${rows}, var(--block-size-next, ${BLOCK_SIZE}px))`,
            gap: BLOCK_GAP,
          }}
        >
          {piece.map((row, ri) =>
            row.map((cell, ci) =>
              cell ? (
                <div
                  key={`${ri}-${ci}`}
                  className="aspect-square rounded bg-violet-400/90 shadow-inner"
                  style={{
                    width: `var(--block-size-next, ${BLOCK_SIZE}px)`,
                    height: `var(--block-size-next, ${BLOCK_SIZE}px)`,
                    minWidth: 0,
                    minHeight: 0,
                  }}
                />
              ) : (
                <div
                  key={`${ri}-${ci}`}
                  className="aspect-square opacity-0"
                  style={{
                    width: `var(--block-size-next, ${BLOCK_SIZE}px)`,
                    height: `var(--block-size-next, ${BLOCK_SIZE}px)`,
                    minWidth: 0,
                    minHeight: 0,
                  }}
                />
              )
            )
          )}
        </div>
      </motion.div>
    </div>
  );
}
