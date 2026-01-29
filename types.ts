export enum TetrominoType {
  I = 'I',
  J = 'J',
  L = 'L',
  O = 'O',
  S = 'S',
  T = 'T',
  Z = 'Z',
}

export interface Tetromino {
  type: TetrominoType;
  shape: number[][]; // 2D matrix representing rotation
}

export interface PlayerPiece {
  tetromino: Tetromino;
  pos: { x: number; y: number };
  collided: boolean;
  rotationIndex: number; // 0, 1, 2, 3
}

// The grid cell contains the type of the locked piece or null
export type CellData = { type: TetrominoType; locked: boolean } | null;
export type Grid = CellData[][];

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAMEOVER = 'GAMEOVER',
}

export interface GameState {
  grid: Grid;
  activePiece: PlayerPiece | null;
  holdPiece: Tetromino | null;
  nextQueue: Tetromino[];
  score: number;
  level: number;
  lines: number;
  status: GameStatus;
  canHold: boolean; // Can only hold once per drop
}
