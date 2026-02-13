export const GRID_SIZE = 9;

/** 0 = empty, 1-6 = color index (Candy Crush style) */
export type Cell = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Grid = Cell[][];

export const COLOR_COUNT = 6;
export function getRandomColor(): Cell {
  return (1 + Math.floor(Math.random() * COLOR_COUNT)) as Cell;
}

/** Same colors as grid cells (1–6). Use for pieces so "which color I'm putting" is clear. */
export const CELL_COLOR_HEX: Record<number, string> = {
  1: "#ef4444", /* red */
  2: "#eab308", /* yellow */
  3: "#22c55e", /* green */
  4: "#3b82f6", /* blue */
  5: "#a855f7", /* purple */
  6: "#f97316", /* orange */
};

// Piece: 2D array where 1 = block. Origin top-left.
export type PieceShape = number[][];

export const PIECE_SHAPES: PieceShape[] = [
  [[1]], // single
  [[1, 1]], // 2 horizontal
  [[1], [1]], // 2 vertical
  [[1, 1], [1, 1]], // 2x2 square
  [[1, 1, 1]], // 3 horizontal
  [[1], [1], [1]], // 3 vertical
  [[1, 1], [1, 0]], // L
  [[1, 1], [0, 1]], // reverse L
  [[1, 0], [1, 1]], // L rotated
  [[0, 1], [1, 1]], // reverse L rotated
  [[1, 1, 1], [0, 1, 0]], // T
  [[0, 1, 0], [1, 1, 1]], // T down
  [[1, 0], [1, 0], [1, 1]], // big L
  [[0, 1], [0, 1], [1, 1]], // big reverse L
  [[1, 1, 1], [1, 0, 0]], // big L flat
  [[1, 1, 1], [0, 0, 1]], // big reverse L flat
  [[1, 1], [1, 1], [1, 0]], // 3+2
  [[1, 1, 1, 1]], // 4 line
  [[1], [1], [1], [1]], // 4 vertical
  [[1, 1, 1], [0, 1, 0], [0, 1, 0]], // T tall
];

export function createEmptyGrid(): Grid {
  return Array(GRID_SIZE)
    .fill(0)
    .map(() => Array(GRID_SIZE).fill(0) as Cell[]);
}

export function rotatePiece(piece: PieceShape): PieceShape {
  const rows = piece.length;
  const cols = piece[0]?.length ?? 0;
  const rotated: number[][] = [];
  for (let c = 0; c < cols; c++) {
    const row: number[] = [];
    for (let r = rows - 1; r >= 0; r--) row.push(piece[r][c]);
    rotated.push(row);
  }
  return rotated;
}

function getPieceBounds(piece: PieceShape) {
  let minR = piece.length,
    maxR = -1,
    minC = piece[0]?.length ?? 0,
    maxC = -1;
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < (piece[r]?.length ?? 0); c++) {
      if (piece[r][c]) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }
  return { minR, maxR, minC, maxC };
}

export function canPlacePiece(
  grid: Grid,
  piece: PieceShape,
  row: number,
  col: number
): boolean {
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < (piece[r]?.length ?? 0); c++) {
      if (piece[r][c]) {
        const gr = row + r;
        const gc = col + c;
        if (gr < 0 || gr >= GRID_SIZE || gc < 0 || gc >= GRID_SIZE) return false;
        if (grid[gr][gc]) return false;
      }
    }
  }
  return true;
}

export function placePiece(
  grid: Grid,
  piece: PieceShape,
  row: number,
  col: number,
  color: Cell
): Grid {
  const next = grid.map((r) => [...r] as Cell[]);
  for (let r = 0; r < piece.length; r++) {
    for (let c = 0; c < (piece[r]?.length ?? 0); c++) {
      if (piece[r][c]) next[row + r][col + c] = color;
    }
  }
  return next;
}

export function getFullRowsAndCols(grid: Grid): { rows: number[]; cols: number[] } {
  const rows: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    if (grid[i].every((c) => c !== 0)) rows.push(i);
    if (grid.every((r) => r[i] !== 0)) cols.push(i);
  }
  return { rows, cols };
}

export function clearRowsAndCols(
  grid: Grid,
  rows: number[],
  cols: number[]
): Grid {
  const next = grid.map((r) => [...r] as Cell[]);
  for (const r of rows) for (let c = 0; c < GRID_SIZE; c++) next[r][c] = 0;
  for (const c of cols) for (let r = 0; r < GRID_SIZE; r++) next[r][c] = 0;
  return next;
}

export function countBlocks(piece: PieceShape): number {
  return piece.flat().filter(Boolean).length;
}

export function scoreForClear(linesCleared: number): number {
  // 10 per line, bonus for multiple
  return linesCleared * 10 * (linesCleared + 1);
}

export function hasAnyPlacement(grid: Grid, piece: PieceShape): boolean {
  const { maxR, maxC } = getPieceBounds(piece);
  const h = maxR + 1;
  const w = maxC + 1;
  for (let r = 0; r <= GRID_SIZE - h; r++) {
    for (let c = 0; c <= GRID_SIZE - w; c++) {
      if (canPlacePiece(grid, piece, r, c)) return true;
    }
  }
  return false;
}
