"use client";

import { motion } from "framer-motion";
import type { PieceShape } from "@/lib/gameLogic";
import { CELL_COLOR_HEX } from "@/lib/gameLogic";
import { cn } from "@/lib/utils";

const BLOCK_GAP = 2;
const BLOCK_SIZE = 28;

type DraggablePieceSlotProps = {
  piece: PieceShape;
  pieceColor: number; // 1–6, same as grid so you see which color you're putting
  slotIndex: 0 | 1 | 2;
  disabled?: boolean;
  onPointerDragStart: (slotIndex: 0 | 1 | 2, piece: PieceShape, clientX: number, clientY: number, isTouch: boolean) => void;
  isDragging?: boolean;
};

export function DraggablePieceSlot({
  piece,
  pieceColor,
  slotIndex,
  disabled,
  onPointerDragStart,
  isDragging,
}: DraggablePieceSlotProps) {
  const blockColor = CELL_COLOR_HEX[pieceColor] ?? "#a855f7";
  const rows = piece.length;
  const cols = piece[0]?.length ?? 0;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    onPointerDragStart(slotIndex, piece, e.clientX, e.clientY, e.pointerType === "touch");
  };

  return (
    <div className="flex flex-col items-center bg-transparent">
      <motion.div
        className="inline-block bg-transparent"
        whileHover={!disabled && !isDragging ? { scale: 1.02 } : undefined}
        whileTap={!disabled && !isDragging ? { scale: 0.98 } : undefined}
      >
        <div
          onPointerDown={handlePointerDown}
          className={cn(
            "cursor-grab touch-manipulation outline-none ring-0 border-0 border-none shadow-none focus:outline-none focus:ring-0 transition-opacity !bg-transparent",
            "active:cursor-grabbing",
            disabled && "cursor-not-allowed opacity-60",
            isDragging && "opacity-40"
          )}
          style={{
            width: cols * (BLOCK_SIZE + BLOCK_GAP) - BLOCK_GAP,
            height: rows * (BLOCK_SIZE + BLOCK_GAP) - BLOCK_GAP,
            touchAction: "none",
            background: "transparent",
          }}
        >
          <div
            className="grid bg-transparent"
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
                    className="aspect-square rounded"
                    style={{
                      width: `var(--block-size, ${BLOCK_SIZE}px)`,
                      height: `var(--block-size, ${BLOCK_SIZE}px)`,
                      minWidth: 0,
                      minHeight: 0,
                      backgroundColor: blockColor,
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
    </div>
  );
}
