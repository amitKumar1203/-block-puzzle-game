"use client";

import { useRef, useEffect, useCallback, useState, forwardRef } from "react";
import { motion } from "framer-motion";
import { GameBoard } from "@/components/GameBoard";
import type { GameBoardRef } from "@/components/GameBoard";
import { DraggablePieceSlot } from "@/components/DraggablePieceSlot";
import { GameOver } from "@/components/GameOver";
import { useBlockPuzzle } from "@/hooks/useBlockPuzzle";
import { useGameSounds } from "@/hooks/useGameSounds";
import { fireConfetti, fireGameOverConfetti } from "@/lib/confetti";
import type { PieceShape } from "@/lib/gameLogic";
import { CELL_COLOR_HEX } from "@/lib/gameLogic";

const BLOCK_GAP = 2;
const BLOCK_SIZE = 28;
const DRAG_OFFSET_UP = 56;
const DRAG_OFFSET_UP_TOUCH = 32;

const DragPreview = forwardRef<HTMLDivElement, { piece: PieceShape; colorIndex: number; x: number; y: number; isTouch: boolean }>(
  function DragPreview({ piece, colorIndex, x, y, isTouch }, ref) {
    const rows = piece.length;
    const cols = piece[0]?.length ?? 0;
    const w = cols * (BLOCK_SIZE + BLOCK_GAP) + 16;
    const h = rows * (BLOCK_SIZE + BLOCK_GAP) + 16;
    const blockColor = CELL_COLOR_HEX[colorIndex] ?? "#a855f7";
    const offset = isTouch ? DRAG_OFFSET_UP_TOUCH : DRAG_OFFSET_UP;
    return (
      <div
        ref={ref}
        className="pointer-events-none fixed left-0 top-0 z-[1000] rounded-xl p-2 outline-none ring-0 border-0"
        style={{
          width: w,
          height: h,
          transform: `translate(-50%, -50%) translate3d(${x}px, ${y - offset}px, 0)`,
          willChange: "transform",
        }}
      >
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${BLOCK_SIZE}px)`,
          gridTemplateRows: `repeat(${rows}, ${BLOCK_SIZE}px)`,
          gap: BLOCK_GAP,
        }}
      >
        {piece.map((row, ri) =>
          row.map((cell, ci) =>
            cell ? (
              <div
                key={`${ri}-${ci}`}
                className="rounded shadow-inner"
                style={{
                  width: BLOCK_SIZE,
                  height: BLOCK_SIZE,
                  backgroundColor: blockColor,
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.2)",
                }}
              />
            ) : (
              <div key={`${ri}-${ci}`} className="opacity-0" style={{ width: BLOCK_SIZE, height: BLOCK_SIZE }} />
            )
          )
        )}
      </div>
    </div>
    );
  }
);

export default function BlockPuzzlePage() {
  const sounds = useGameSounds();
  const prevLinesRef = useRef(0);
  const boardRef = useRef<GameBoardRef>(null);
  const [drag, setDrag] = useState<{
    slotIndex: 0 | 1 | 2;
    piece: PieceShape;
    colorIndex: number;
    x: number;
    y: number;
    isTouch: boolean;
  } | null>(null);
  const [piecesReady, setPiecesReady] = useState(false);

  const posRef = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);
  const dragRef = useRef(drag);
  const previewRef = useRef<HTMLDivElement>(null);
  const isTouchRef = useRef(false);
  dragRef.current = drag;

  const {
    grid,
    score,
    linesCleared,
    pieces,
    pieceColors,
    status,
    tryPlace,
    reset,
    lastPlacedCells,
    clearingCells,
  } = useBlockPuzzle({
    onPiecePlaced: (placed) => placed && sounds.playPlace(),
    onLinesCleared: (count) => {
      sounds.playClear(count);
      fireConfetti(count);
    },
    onGameOver: () => {
      sounds.playGameOver();
      fireGameOverConfetti();
    },
  });

  useEffect(() => {
    if (linesCleared > prevLinesRef.current) prevLinesRef.current = linesCleared;
  }, [linesCleared]);

  useEffect(() => {
    const t = setTimeout(() => setPiecesReady(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handlePointerDragStart = useCallback(
    (slotIndex: 0 | 1 | 2, piece: PieceShape, clientX: number, clientY: number, isTouch: boolean) => {
      if (status !== "playing") return;
      const colorIndex = pieceColors[slotIndex] ?? 1;
      isTouchRef.current = isTouch;
      setDrag({ slotIndex, piece, colorIndex, x: clientX, y: clientY, isTouch });
    },
    [status, pieceColors]
  );

  useEffect(() => {
    if (!drag) return;
    const offset = drag.isTouch ? DRAG_OFFSET_UP_TOUCH : DRAG_OFFSET_UP;
    const onMove = (e: PointerEvent) => {
      e.preventDefault();
      posRef.current = { x: e.clientX, y: e.clientY };
      if (rafId.current === 0) {
        rafId.current = requestAnimationFrame(() => {
          const { x, y } = posRef.current;
          const el = previewRef.current;
          if (el) {
            el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y - offset}px, 0)`;
          }
          setDrag((d) => (d ? { ...d, x, y } : null));
          rafId.current = 0;
        });
      }
    };
    const onUp = (e: PointerEvent) => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
        rafId.current = 0;
      }
      const d = dragRef.current;
      const cell = boardRef.current?.getCellFromPoint(e.clientX, e.clientY);
      if (cell && d && boardRef.current?.canPlaceAt(cell.row, cell.col, d.piece)) {
        tryPlace(cell.row, cell.col, d.slotIndex);
      }
      setDrag(null);
    };
    window.addEventListener("pointermove", onMove, { passive: false, capture: true });
    window.addEventListener("pointerup", onUp, { capture: true });
    window.addEventListener("pointercancel", onUp, { capture: true });
    document.body.style.touchAction = "none";
    document.body.style.userSelect = "none";
    return () => {
      window.removeEventListener("pointermove", onMove, { capture: true });
      window.removeEventListener("pointerup", onUp, { capture: true });
      window.removeEventListener("pointercancel", onUp, { capture: true });
      document.body.style.touchAction = "";
      document.body.style.userSelect = "";
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [drag, tryPlace]);

  const handlePlaceFromBoard = useCallback(
    (row: number, col: number, piece: PieceShape): boolean => {
      const i = pieces.findIndex((p) => p === piece);
      if (i === -1) return false;
      return tryPlace(row, col, i as 0 | 1 | 2);
    },
    [pieces, tryPlace]
  );

  return (
    <div className="min-h-dvh min-h-[100dvh] overflow-x-hidden overflow-y-auto" style={{ background: "#1e1b4b" }}>
      <div className="mx-auto flex min-h-dvh min-h-[100dvh] max-w-lg flex-col px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4">
        <motion.header
          className="flex shrink-0 items-center justify-between py-3"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-slate-400 tracking-wide" style={{ fontSize: "0.8125rem" }}>Lines</span>
            <span className="font-semibold tabular-nums text-violet-300" style={{ fontSize: "1.125rem" }}>{linesCleared}</span>
          </div>
          <div className="relative">
            <motion.button
              type="button"
              onClick={reset}
              className="min-h-[40px] rounded-xl bg-slate-600 px-4 py-2 font-medium text-slate-100 shadow-md transition-[box-shadow,background-color] duration-200 hover:bg-slate-500 hover:shadow-lg active:bg-slate-400"
              style={{ fontSize: "0.9375rem" }}
              whileTap={{ scale: 0.98 }}
              whileHover={{ scale: 1.02 }}
            >
              New Game
            </motion.button>
            <span className="absolute -right-1 -top-1 rounded bg-violet-400 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              New
            </span>
          </div>
        </motion.header>

        <motion.div
          className="flex shrink-0 justify-center py-2"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.05 }}
        >
          <p className="font-bold tabular-nums text-white drop-shadow-sm" style={{ fontSize: "clamp(3rem, 12vw, 4.5rem)", lineHeight: 1, letterSpacing: "-0.02em" }}>
            {score}
          </p>
        </motion.div>

        <motion.div
          className="relative flex shrink-0 flex-1 flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="relative w-full max-w-[min(420px,92vw)]">
            {drag && (
              <DragPreview
                ref={previewRef}
                piece={drag.piece}
                colorIndex={drag.colorIndex}
                x={drag.x}
                y={drag.y}
                isTouch={drag.isTouch}
              />
            )}
            <GameBoard
              ref={boardRef}
              grid={grid}
              currentPiece={pieces[0]}
              onPlace={handlePlaceFromBoard}
              disabled={status !== "playing"}
              dragPosition={drag ? { x: drag.x, y: drag.y } : null}
              dragPiece={drag?.piece ?? null}
              dragPieceColor={drag?.colorIndex}
              lastPlacedCells={lastPlacedCells}
              clearingCells={clearingCells}
            />
            {status === "gameover" && <GameOver score={score} onRestart={reset} />}
          </div>
        </motion.div>

        <motion.div
          className="flex shrink-0 flex-wrap items-center justify-center gap-3 py-4 sm:gap-5"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: piecesReady ? 1 : 0, y: piecesReady ? 0 : 12 }}
          transition={{ duration: 0.35, delay: piecesReady ? 0 : 0.15, ease: "easeOut" }}
        >
          <DraggablePieceSlot
            piece={pieces[0]}
            pieceColor={pieceColors[0] ?? 1}
            slotIndex={0}
            disabled={status !== "playing"}
            onPointerDragStart={handlePointerDragStart}
            isDragging={drag?.slotIndex === 0}
          />
          <DraggablePieceSlot
            piece={pieces[1]}
            pieceColor={pieceColors[1] ?? 2}
            slotIndex={1}
            disabled={status !== "playing"}
            onPointerDragStart={handlePointerDragStart}
            isDragging={drag?.slotIndex === 1}
          />
          <DraggablePieceSlot
            piece={pieces[2]}
            pieceColor={pieceColors[2] ?? 3}
            slotIndex={2}
            disabled={status !== "playing"}
            onPointerDragStart={handlePointerDragStart}
            isDragging={drag?.slotIndex === 2}
          />
        </motion.div>
      </div>
    </div>
  );
}
