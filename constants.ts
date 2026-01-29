import { Tetromino, TetrominoType } from './types';

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

// Scoring (Guideline)
export const POINTS = {
  SINGLE: 100,
  DOUBLE: 300,
  TRIPLE: 500,
  TETRIS: 800,
  SOFT_DROP: 1, // per cell
  HARD_DROP: 2, // per cell
};

export const TETROMINOS: Record<TetrominoType, Tetromino> = {
  [TetrominoType.I]: {
    type: TetrominoType.I,
    shape: [
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
      [0, 1, 0, 0],
    ],
  },
  [TetrominoType.J]: {
    type: TetrominoType.J,
    shape: [
      [0, 1, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  },
  [TetrominoType.L]: {
    type: TetrominoType.L,
    shape: [
      [0, 1, 0],
      [0, 1, 0],
      [0, 1, 1],
    ],
  },
  [TetrominoType.O]: {
    type: TetrominoType.O,
    shape: [
      [1, 1],
      [1, 1],
    ],
  },
  [TetrominoType.S]: {
    type: TetrominoType.S,
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  [TetrominoType.T]: {
    type: TetrominoType.T,
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  [TetrominoType.Z]: {
    type: TetrominoType.Z,
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
};

// Colors mapping for Tailwind classes (Border and BG)
export const COLORS: Record<TetrominoType, { bg: string; border: string; glow: string }> = {
  [TetrominoType.I]: { bg: 'bg-cyan-500', border: 'border-cyan-300', glow: 'shadow-cyan-500/50' },
  [TetrominoType.J]: { bg: 'bg-blue-600', border: 'border-blue-400', glow: 'shadow-blue-600/50' },
  [TetrominoType.L]: { bg: 'bg-orange-500', border: 'border-orange-300', glow: 'shadow-orange-500/50' },
  [TetrominoType.O]: { bg: 'bg-yellow-400', border: 'border-yellow-200', glow: 'shadow-yellow-400/50' },
  [TetrominoType.S]: { bg: 'bg-green-500', border: 'border-green-300', glow: 'shadow-green-500/50' },
  [TetrominoType.T]: { bg: 'bg-purple-600', border: 'border-purple-400', glow: 'shadow-purple-600/50' },
  [TetrominoType.Z]: { bg: 'bg-red-500', border: 'border-red-300', glow: 'shadow-red-500/50' },
};

// Super Rotation System (SRS) Wall Kicks
// [x, y] - y is inverted in most renderers but here we treat row index as y increasing downwards
// Standard: J, L, S, T, Z
export const SRS_KICKS = {
  JLSTZ: {
    '0-1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '1-0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '1-2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '2-1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '2-3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '3-2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '3-0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '0-3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  },
  I: {
    '0-1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    '1-0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    '1-2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
    '2-1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    '2-3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
    '3-2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
    '3-0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
    '0-3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  }
};
