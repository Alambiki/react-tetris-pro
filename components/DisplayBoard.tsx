import React from 'react';
import Cell from './Cell';
import { GameState, TetrominoType } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../constants';

interface Props {
  gameState: GameState;
  ghostY: number;
}

const DisplayBoard: React.FC<Props> = ({ gameState, ghostY }) => {
  const { grid, activePiece } = gameState;

  // We construct the visual grid by merging the static grid, the active piece, and the ghost piece
  const renderGrid = () => {
    // Create a temporary display grid based on current grid state
    const display: (TetrominoType | 'GHOST' | null)[][] = grid.map(row => 
        row.map(cell => cell ? cell.type : null)
    );

    if (activePiece) {
        const { tetromino, pos } = activePiece;

        // 1. Draw Ghost
        tetromino.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const boardY = y + ghostY;
                    const boardX = x + pos.x;
                    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
                        // Only draw ghost if the cell is empty (should be, but safety first)
                        if (!display[boardY][boardX]) {
                            display[boardY][boardX] = 'GHOST';
                        }
                    }
                }
            });
        });

        // 2. Draw Active Piece (Overwrites ghost)
        tetromino.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const boardY = y + pos.y;
                    const boardX = x + pos.x;
                    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
                        display[boardY][boardX] = tetromino.type;
                    }
                }
            });
        });
    }

    return display;
  };

  const visualGrid = renderGrid();

  return (
    <div 
        className="grid gap-[1px] bg-slate-800 p-1 border-4 border-slate-700 rounded-lg shadow-2xl"
        style={{
            gridTemplateColumns: `repeat(${BOARD_WIDTH}, minmax(0, 1fr))`,
            width: 'min(80vw, 350px)',
            aspectRatio: `${BOARD_WIDTH}/${BOARD_HEIGHT}`
        }}
    >
      {visualGrid.map((row, y) =>
        row.map((type, x) => (
          <Cell key={`${y}-${x}`} type={type} />
        ))
      )}
    </div>
  );
};

export default DisplayBoard;
