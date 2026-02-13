"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  type Cell,
  type Grid,
  type PieceShape,
  createEmptyGrid,
  canPlacePiece,
  placePiece,
  getFullRowsAndCols,
  clearRowsAndCols,
  scoreForClear,
  PIECE_SHAPES,
  getRandomColor,
  hasAnyPlacement,
  countBlocks,
} from "@/lib/gameLogic";

function randomPiece(): PieceShape {
  const shape = PIECE_SHAPES[Math.floor(Math.random() * PIECE_SHAPES.length)];
  return shape.map((row) => [...row]);
}

/** Stable initial piece so server and client render the same (avoids hydration mismatch). */
function initialPiece(): PieceShape {
  const shape = PIECE_SHAPES[0];
  return shape.map((row) => [...row]);
}

export type GameStatus = "playing" | "gameover" | "paused";

export type UseBlockPuzzleCallbacks = {
  onPiecePlaced?: (placed: boolean) => void;
  onLinesCleared?: (count: number) => void;
  onGameOver?: () => void;
};

export function useBlockPuzzle(callbacks?: UseBlockPuzzleCallbacks) {
  const { onPiecePlaced, onLinesCleared, onGameOver } = callbacks ?? {};
  const [grid, setGrid] = useState<Grid>(() => createEmptyGrid());
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [linesCleared, setLinesCleared] = useState(0);
  const [pieces, setPieces] = useState<PieceShape[]>(() => [initialPiece(), initialPiece(), initialPiece()]);
  const [pieceColors, setPieceColors] = useState<[number, number, number]>([1, 2, 3]);
  const [status, setStatus] = useState<GameStatus>("playing");
  const [lastPlacedCells, setLastPlacedCells] = useState<Set<string>>(new Set());
  const [clearingCells, setClearingCells] = useState<Set<string>>(new Set());
  const placedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // After mount, replace with random pieces and assign each a color
  useEffect(() => {
    setPieces([randomPiece(), randomPiece(), randomPiece()]);
    setPieceColors([getRandomColor(), getRandomColor(), getRandomColor()]);
  }, []);

  useEffect(() => {
    return () => {
      if (placedTimeoutRef.current) clearTimeout(placedTimeoutRef.current);
      if (clearingTimeoutRef.current) clearTimeout(clearingTimeoutRef.current);
    };
  }, []);

  const tryPlace = useCallback(
    (row: number, col: number, slotIndex: 0 | 1 | 2) => {
      if (status !== "playing") return false;
      const piece = pieces[slotIndex];
      if (!piece || !canPlacePiece(grid, piece, row, col)) return false;
      const cells: string[] = [];
      for (let r = 0; r < piece.length; r++) {
        for (let c = 0; c < (piece[r]?.length ?? 0); c++) {
          if (piece[r][c]) cells.push(`${row + r}-${col + c}`);
        }
      }
      if (placedTimeoutRef.current) clearTimeout(placedTimeoutRef.current);
      setLastPlacedCells(new Set(cells));
      placedTimeoutRef.current = setTimeout(() => {
        setLastPlacedCells(new Set());
        placedTimeoutRef.current = null;
      }, 450);
      const color: Cell = pieceColors[slotIndex] as Cell;
      let newGrid = placePiece(grid, piece, row, col, color);
      setScore((s) => s + countBlocks(piece));
      const { rows: fullRows, cols: fullCols } = getFullRowsAndCols(newGrid);
      const total = fullRows.length + fullCols.length;
      if (total > 0) {
        const toClear = new Set<string>();
        fullRows.forEach((r) => {
          for (let c = 0; c < 9; c++) toClear.add(`${r}-${c}`);
        });
        fullCols.forEach((c) => {
          for (let r = 0; r < 9; r++) toClear.add(`${r}-${c}`);
        });
        setClearingCells(toClear);
        setGrid(newGrid);
        onLinesCleared?.(total);
        clearingTimeoutRef.current = setTimeout(() => {
          clearingTimeoutRef.current = null;
          setClearingCells(new Set());
          const clearedGrid = clearRowsAndCols(newGrid, fullRows, fullCols);
          setGrid(clearedGrid);
          setScore((s) => s + scoreForClear(total));
          setLinesCleared((l) => l + total);
          setLevel((l) => Math.floor((linesCleared + total) / 5) + 1);
        }, 380);
      } else {
        setGrid(newGrid);
      }
      const nextPieces = [...pieces];
      nextPieces[slotIndex] = randomPiece();
      setPieces(nextPieces);
      setPieceColors((prev) => {
        const next = [...prev] as [number, number, number];
        next[slotIndex] = getRandomColor();
        return next;
      });
      const gridAfter = total > 0 ? clearRowsAndCols(newGrid, fullRows, fullCols) : newGrid;
      const anyCanPlace = nextPieces.some((p) => hasAnyPlacement(gridAfter, p));
      if (!anyCanPlace) {
        setStatus("gameover");
        onGameOver?.();
      }
      onPiecePlaced?.(true);
      return true;
    },
    [grid, status, pieces, linesCleared, onPiecePlaced, onLinesCleared, onGameOver]
  );

  const reset = useCallback(() => {
    if (placedTimeoutRef.current) clearTimeout(placedTimeoutRef.current);
    if (clearingTimeoutRef.current) clearTimeout(clearingTimeoutRef.current);
    placedTimeoutRef.current = null;
    clearingTimeoutRef.current = null;
    setLastPlacedCells(new Set());
    setClearingCells(new Set());
    setGrid(createEmptyGrid());
    setScore(0);
    setLevel(1);
    setLinesCleared(0);
    setPieces([randomPiece(), randomPiece(), randomPiece()]);
    setPieceColors([getRandomColor(), getRandomColor(), getRandomColor()]);
    setStatus("playing");
  }, []);

  return {
    grid,
    score,
    level,
    linesCleared,
    pieces,
    pieceColors,
    status,
    tryPlace,
    reset,
    lastPlacedCells,
    clearingCells,
  };
}
