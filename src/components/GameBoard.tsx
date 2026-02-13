"use client";

import { forwardRef, useCallback, useImperativeHandle, useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useDroppable } from "@dnd-kit/core";
import { GRID_SIZE, canPlacePiece, CELL_COLOR_HEX, type Grid, type PieceShape } from "@/lib/gameLogic";
import { cn } from "@/lib/utils";

const BOARD_DROPPABLE_ID = "game-board";

/** Candy Crush style block colors (index 0 = empty, 1-6 = colors) */
const CELL_COLORS: Record<number, string> = {
  0: "",
  1: "#ef4444", /* red */
  2: "#eab308", /* yellow */
  3: "#22c55e", /* green */
  4: "#3b82f6", /* blue */
  5: "#a855f7", /* purple */
  6: "#f97316", /* orange */
};

const CELL_GAP = 2;
const BOARD_PADDING = 8;

export type GameBoardRef = {
  getCellFromPoint: (clientX: number, clientY: number) => { row: number; col: number } | null;
  canPlaceAt: (row: number, col: number, piece: PieceShape) => boolean;
};

type GameBoardProps = {
  grid: Grid;
  currentPiece: PieceShape;
  onPlace: (row: number, col: number, piece: PieceShape) => boolean;
  disabled?: boolean;
  /** When dragging the piece with pointer (touch/mouse), pass position for drop highlight */
  dragPosition?: { x: number; y: number } | null;
  /** Piece being dragged (for pointer drag); used to show valid drop cell */
  dragPiece?: PieceShape | null;
  /** Color index 1–6 of the piece being dragged; ghost uses this so you see which color you're putting */
  dragPieceColor?: number;
  /** Cell keys "row-col" that were just placed (for drop highlight animation) */
  lastPlacedCells?: Set<string>;
  /** Cell keys "row-col" that are currently playing the clear/destroy animation */
  clearingCells?: Set<string>;
};

/** Minimum cell size: larger on narrow screens for better touch targets */
const MIN_CELL_PX = 24;
const MIN_CELL_PX_MOBILE = 38;

function useCellSize(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [cellSize, setCellSize] = useState(36);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      const isNarrow = typeof window !== "undefined" && window.innerWidth < 640;
      const minSize = isNarrow ? MIN_CELL_PX_MOBILE : MIN_CELL_PX;
      const totalGap = (GRID_SIZE - 1) * CELL_GAP;
      const content = w - BOARD_PADDING * 2;
      const size = Math.floor((content - totalGap) / GRID_SIZE);
      setCellSize(Math.max(minSize, size));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);
  return cellSize;
}

export const GameBoard = forwardRef<GameBoardRef, GameBoardProps>(function GameBoard(
  {
    grid,
    currentPiece,
    onPlace,
    disabled,
    dragPosition = null,
    dragPiece = null,
    dragPieceColor,
    lastPlacedCells = new Set(),
    clearingCells = new Set(),
  },
  ref
) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [dragOver, setDragOver] = useState<{ row: number; col: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pressedCell, setPressedCell] = useState<{ row: number; col: number } | null>(null);
  const cellSize = useCellSize(wrapperRef);

  const { setNodeRef: setDroppableRef } = useDroppable({ id: BOARD_DROPPABLE_ID });

  const totalGap = (GRID_SIZE - 1) * CELL_GAP;
  const gridInner = GRID_SIZE * cellSize + totalGap;
  const boardSize = BOARD_PADDING * 2 + gridInner;

  const getCellFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left - BOARD_PADDING;
      const y = clientY - rect.top - BOARD_PADDING;
      const step = cellSize + CELL_GAP;
      const col = Math.floor(x / step);
      const row = Math.floor(y / step);
      if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) return { row, col };
      return null;
    },
    [cellSize]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (disabled) return;
      setIsDragging(true);
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    [disabled]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || disabled) return;
      const cell = getCellFromPoint(e.clientX, e.clientY);
      setDragOver(cell);
    },
    [isDragging, disabled, getCellFromPoint]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging || disabled) return;
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
      setIsDragging(false);
      setDragOver(null);
    },
    [isDragging, disabled]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const cell = getCellFromPoint(e.clientX, e.clientY);
    setDragOver(cell ?? null);
  }, [getCellFromPoint]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const cell = getCellFromPoint(e.clientX, e.clientY);
      if (cell) {
        onPlace(cell.row, cell.col, currentPiece);
      }
      setDragOver(null);
    },
    [getCellFromPoint, onPlace, currentPiece]
  );

  const canPlaceAt = useCallback(
    (row: number, col: number) => canPlacePiece(grid, currentPiece, row, col),
    [grid, currentPiece]
  );

  const canPlacePieceAt = useCallback(
    (row: number, col: number, piece: PieceShape) => canPlacePiece(grid, piece, row, col),
    [grid]
  );

  useImperativeHandle(
    ref,
    () => ({
      getCellFromPoint,
      canPlaceAt: canPlacePieceAt,
    }),
    [getCellFromPoint, canPlacePieceAt]
  );

  const effectiveDragOver =
    dragPosition != null ? getCellFromPoint(dragPosition.x, dragPosition.y) : dragOver;
  const pieceForHighlight = dragPosition != null && dragPiece ? dragPiece : currentPiece;
  const isValidDrop =
    effectiveDragOver &&
    canPlacePiece(grid, pieceForHighlight, effectiveDragOver.row, effectiveDragOver.col);

  const isDropGhostCell = useCallback(
    (ri: number, ci: number) => {
      if (!effectiveDragOver || !isValidDrop) return false;
      const dr = effectiveDragOver.row;
      const dc = effectiveDragOver.col;
      const r = ri - dr;
      const c = ci - dc;
      if (r < 0 || c < 0 || r >= pieceForHighlight.length || c >= (pieceForHighlight[0]?.length ?? 0))
        return false;
      return pieceForHighlight[r][c] === 1;
    },
    [effectiveDragOver, isValidDrop, pieceForHighlight]
  );

  return (
    <div className="flex w-full flex-col items-center">
      <motion.div
        ref={wrapperRef}
        className="flex aspect-square w-full max-w-[min(420px,92vw)] justify-center"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <motion.div
          ref={(el) => {
            (boardRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
            setDroppableRef(el);
          }}
          className="relative flex select-none overflow-hidden rounded-2xl bg-slate-700 shadow-xl"
          style={{
            width: boardSize,
            height: boardSize,
            padding: BOARD_PADDING,
            touchAction: isDragging ? "none" : "manipulation",
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => { if (!dragPosition) setDragOver(null); }}
          onPointerCancel={() => { setIsDragging(false); setDragOver(null); }}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onDragLeave={() => { if (!dragPosition) setDragOver(null); }}
          whileHover={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.35)" }}
          transition={{ type: "tween", duration: 0.2 }}
        >
          {/* Grid: gap shows board bg = visible grid lines; cells darker */}
          <div
            className="grid shrink-0 overflow-hidden rounded-lg bg-slate-600"
            style={{
              width: gridInner,
              height: gridInner,
              gridTemplateColumns: `repeat(${GRID_SIZE}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, ${cellSize}px)`,
              gap: CELL_GAP,
            }}
          >
            {grid.map((row, ri) =>
              row.map((cell, ci) => {
                const cellKey = `${ri}-${ci}`;
                const justPlaced = lastPlacedCells.has(cellKey);
                const showDropGhost = isDropGhostCell(ri, ci);
                const isPressed = pressedCell?.row === ri && pressedCell?.col === ci;
                const isClearing = clearingCells.has(cellKey);
                const bgColor = cell ? (CELL_COLORS[cell] ?? "#a855f7") : undefined;
                const ghostColor = showDropGhost && dragPieceColor ? (CELL_COLOR_HEX[dragPieceColor] ?? "#a855f7") : undefined;
                return (
                  <motion.button
                    key={cellKey}
                    type="button"
                    disabled={disabled}
                    onPointerDown={() => !disabled && setPressedCell({ row: ri, col: ci })}
                    onPointerUp={() => setPressedCell(null)}
                    onPointerLeave={() => setPressedCell(null)}
                    onPointerCancel={() => setPressedCell(null)}
                    className={cn(
                      "grid-cell rounded-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-inset touch-manipulation select-none shadow-inner",
                      !cell && "bg-slate-700 hover:bg-slate-600 active:bg-slate-500",
                      showDropGhost && "cell-drop-ghost",
                      justPlaced && "cell-just-placed",
                      isClearing && "cell-clearing",
                      isPressed && !cell && "!bg-slate-500 !scale-95 cell-touch-press"
                    )}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      minWidth: cellSize,
                      minHeight: cellSize,
                      ...(bgColor ? { backgroundColor: bgColor } : {}),
                      ...(ghostColor ? { backgroundColor: ghostColor, opacity: 0.85 } : {}),
                    }}
                    whileHover={!disabled && !cell ? { scale: 1.06, transition: { duration: 0.12 } } : undefined}
                    whileTap={!disabled ? { scale: 0.92, transition: { duration: 0.06 } } : undefined}
                    transition={{ type: "tween", duration: 0.12 }}
                  />
                );
              })
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
});
