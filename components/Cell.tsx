import React from 'react';
import { TetrominoType } from '../types';
import { COLORS } from '../constants';

interface CellProps {
  type: TetrominoType | 'GHOST' | null;
}

const Cell: React.FC<CellProps> = React.memo(({ type }) => {
  if (!type) {
    return <div className="w-full h-full bg-slate-900/50 border border-slate-800/50 rounded-sm" />;
  }

  if (type === 'GHOST') {
    return <div className="w-full h-full bg-slate-700/30 border border-slate-600/30 rounded-sm" />;
  }

  const color = COLORS[type];
  
  return (
    <div className={`w-full h-full ${color.bg} border-2 ${color.border} rounded-sm shadow-[inset_0_2px_4px_rgba(255,255,255,0.3)] box-border`} />
  );
});

export default Cell;
