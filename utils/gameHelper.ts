import { BOARD_HEIGHT, BOARD_WIDTH, TETROMINOS } from '../constants';
import { Grid, Tetromino, TetrominoType, CellData } from '../types';

export const createBoard = (): Grid =>
  Array.from(Array(BOARD_HEIGHT), () => Array(BOARD_WIDTH).fill(null));

// 7-Bag Randomizer
export const shuffleBag = (): Tetromino[] => {
  const pieces = Object.values(TETROMINOS);
  // Fisher-Yates shuffle
  for (let i = pieces.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
  }
  return pieces;
};

// Check for collision
export const checkCollision = (
  piece: Tetromino,
  grid: Grid,
  pos: { x: number; y: number }
): boolean => {
  for (let y = 0; y < piece.shape.length; y += 1) {
    for (let x = 0; x < piece.shape[y].length; x += 1) {
      // 1. Check if the cell is part of the actual piece
      if (piece.shape[y][x] !== 0) {
        // 2. Calculate actual board coordinates
        const boardX = x + pos.x;
        const boardY = y + pos.y;

        // 3. Check bounds
        if (
          boardY >= BOARD_HEIGHT ||
          boardX < 0 ||
          boardX >= BOARD_WIDTH
        ) {
          return true;
        }

        // 4. Check if cell is occupied (only if within vertical bounds)
        // If boardY < 0 (spawn area), we don't collide with 'locked' cells usually,
        // but for game over check we might. Here we assume grid handles y>=0.
        if (boardY >= 0 && grid[boardY][boardX] && grid[boardY][boardX]?.locked) {
          return true;
        }
      }
    }
  }
  return false;
};

// Matrix Rotation
export const rotateMatrix = (matrix: number[][], dir: 1 | -1): number[][] => {
  // Transpose
  const transposed = matrix.map((row, i) =>
    row.map((val, j) => matrix[j][i])
  );
  // Reverse rows for clockwise, or reverse elements in rows for anti-clockwise
  if (dir === 1) {
    return transposed.map((row) => row.reverse());
  } else {
    return transposed.reverse();
  }
};
