import React from 'react';
import Cell from './Cell';
import { Tetromino } from '../types';

const MiniGrid: React.FC<{ piece: Tetromino | null, label: string }> = ({ piece, label }) => {
  // 4x4 grid for preview
  const grid = Array(4).fill(null).map(() => Array(4).fill(null));

  if (piece) {
    // Center the piece in 4x4
    const offsetX = piece.type === 'O' ? 1 : piece.type === 'I' ? 0 : 1;
    const offsetY = piece.type === 'I' ? 0 : 1;
    
    piece.shape.forEach((row, y) => {
        row.forEach((val, x) => {
            if (val !== 0) grid[y + offsetY][x + offsetX] = piece.type;
        });
    });
  }

  return (
    <div className="flex flex-col items-center mb-4">
      <h3 className="text-slate-400 text-sm font-bold mb-2 uppercase tracking-widest">{label}</h3>
      <div className="grid grid-rows-4 grid-cols-4 gap-[1px] bg-slate-800 p-1 border-2 border-slate-700 rounded w-24 h-24">
        {grid.map((row, y) => 
            row.map((type, x) => <Cell key={`mini-${y}-${x}`} type={type} />)
        )}
      </div>
    </div>
  );
};

export const HoldPiece: React.FC<{ piece: Tetromino | null, canHold: boolean }> = ({ piece, canHold }) => {
    return (
        <div className={canHold ? "opacity-100" : "opacity-50 grayscale"}>
             <MiniGrid piece={piece} label="Hold" />
        </div>
    );
};

export const NextQueue: React.FC<{ queue: Tetromino[] }> = ({ queue }) => {
  return (
    <div className="flex flex-col gap-2">
       {/* Show top 3 pieces from queue */}
      {queue.slice(0, 3).map((piece, idx) => (
        <MiniGrid key={idx} piece={piece} label={idx === 0 ? "Next" : ""} />
      ))}
    </div>
  );
};
