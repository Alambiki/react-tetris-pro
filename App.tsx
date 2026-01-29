import React, { useEffect, useState } from 'react';
import { useGameLogic } from './hooks/useGameLogic';
import DisplayBoard from './components/DisplayBoard';
import { HoldPiece, NextQueue } from './components/Previews';
import { GameStatus } from './types';

function App() {
  const { gameState, setGameState, initGame, ghostY } = useGameLogic();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Focus window to capture keys immediately
    window.focus();
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-4 selection:bg-none">
      
      {/* Header */}
      <header className="mb-6 text-center">
        <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
          REACT TETRIS
        </h1>
        <p className="text-slate-500 text-xs mt-1 tracking-widest uppercase">SRS System • 7-Bag • React 18</p>
      </header>

      {/* Game Container */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start justify-center max-w-4xl w-full">
        
        {/* Left Column: Hold & Stats */}
        <div className="flex flex-row md:flex-col gap-4 w-full md:w-auto justify-between md:justify-start order-2 md:order-1">
            <HoldPiece piece={gameState.holdPiece} canHold={gameState.canHold} />
            
            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 min-w-[120px]">
                <div className="mb-4">
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Score</p>
                    <p className="text-xl font-mono text-white">{gameState.score.toLocaleString()}</p>
                </div>
                <div className="mb-4">
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Level</p>
                    <p className="text-xl font-mono text-yellow-400">{gameState.level}</p>
                </div>
                <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Lines</p>
                    <p className="text-xl font-mono text-cyan-400">{gameState.lines}</p>
                </div>
            </div>
        </div>

        {/* Center: Board */}
        <div className="relative order-1 md:order-2">
            <DisplayBoard gameState={gameState} ghostY={ghostY} />
            
            {/* Overlays */}
            {gameState.status === GameStatus.IDLE && (
                <div className="absolute inset-0 bg-slate-900/90 z-10 flex flex-col items-center justify-center rounded-lg border-4 border-slate-700">
                    <button 
                        onClick={initGame}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold rounded-full shadow-lg transform hover:scale-105 transition-all animate-pulse"
                    >
                        START GAME
                    </button>
                    <div className="mt-6 text-slate-400 text-xs text-center space-y-1">
                        <p>ARROWS to Move & Rotate</p>
                        <p>SPACE to Hard Drop</p>
                    </div>
                </div>
            )}

            {gameState.status === GameStatus.GAMEOVER && (
                <div className="absolute inset-0 bg-red-900/90 z-10 flex flex-col items-center justify-center rounded-lg border-4 border-red-700">
                    <h2 className="text-4xl font-black text-white mb-2 drop-shadow-md">GAME OVER</h2>
                    <p className="text-red-200 mb-6 font-mono">Score: {gameState.score}</p>
                    <button 
                        onClick={initGame}
                        className="px-6 py-2 bg-white text-red-900 font-bold rounded-full shadow-lg hover:bg-gray-100 transition-colors"
                    >
                        TRY AGAIN
                    </button>
                </div>
            )}
            
            {gameState.status === GameStatus.PAUSED && (
                <div className="absolute inset-0 bg-slate-900/80 z-10 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm">
                    <h2 className="text-2xl font-bold text-white mb-4">PAUSED</h2>
                    <button 
                        onClick={() => setGameState(prev => ({...prev, status: GameStatus.PLAYING}))}
                        className="px-6 py-2 bg-blue-600 text-white font-bold rounded-full"
                    >
                        RESUME
                    </button>
                </div>
            )}
        </div>

        {/* Right Column: Next Queue */}
        <div className="hidden md:flex flex-col order-3 w-24">
            <NextQueue queue={gameState.nextQueue} />
        </div>
        
        {/* Mobile Next Queue (Horizontal) */}
        <div className="flex md:hidden order-3 w-full justify-center gap-2">
             {gameState.nextQueue.slice(0,3).map((p, i) => (
                 <div key={i} className="scale-75 origin-top">
                     {/* Reusing existing logic but scaling down for mobile layout simplicity */}
                     <NextQueue queue={[p]} />
                 </div>
             ))}
        </div>

      </div>

      {/* Controls Legend for Desktop */}
      <div className="mt-8 hidden md:grid grid-cols-2 gap-x-12 gap-y-2 text-sm text-slate-500 font-mono">
        <div className="flex justify-between w-40"><span>Move</span> <span className="text-slate-300">← →</span></div>
        <div className="flex justify-between w-40"><span>Rotate</span> <span className="text-slate-300">↑</span></div>
        <div className="flex justify-between w-40"><span>Soft Drop</span> <span className="text-slate-300">↓</span></div>
        <div className="flex justify-between w-40"><span>Hard Drop</span> <span className="text-slate-300">Space</span></div>
        <div className="flex justify-between w-40"><span>Hold</span> <span className="text-slate-300">Shift / C</span></div>
        <div className="flex justify-between w-40"><span>Pause</span> <span className="text-slate-300">Esc</span></div>
      </div>
    </div>
  );
}

export default App;