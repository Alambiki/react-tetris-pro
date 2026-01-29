import { useState, useEffect, useCallback, useRef } from 'react';
import {
  createBoard,
  checkCollision,
  shuffleBag,
  rotateMatrix,
} from '../utils/gameHelper';
import {
  GameState,
  GameStatus,
  TetrominoType,
  Grid,
  PlayerPiece,
  Tetromino,
} from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT, SRS_KICKS, POINTS, TETROMINOS } from '../constants';

const INITIAL_SPEED = 1000; // ms

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>({
    grid: createBoard(),
    activePiece: null,
    holdPiece: null,
    nextQueue: [],
    score: 0,
    level: 1,
    lines: 0,
    status: GameStatus.IDLE,
    canHold: true,
  });

  const bagRef = useRef<any[]>([]);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const dropCounterRef = useRef<number>(0);

  // Helper to fill bag if empty
  const getNextPiece = useCallback(() => {
    if (bagRef.current.length === 0) {
      bagRef.current = shuffleBag();
    }
    return bagRef.current.pop();
  }, []);

  const initGame = useCallback(() => {
    bagRef.current = [];
    const initialBag = shuffleBag();
    bagRef.current = [...initialBag]; // Fill bag
    
    // Fill queue
    const queue = [];
    for(let i=0; i<5; i++) {
        queue.push(getNextPiece());
    }

    const firstPiece = queue.shift();
    queue.push(getNextPiece());

    setGameState({
      grid: createBoard(),
      activePiece: {
        tetromino: firstPiece,
        pos: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: -1 }, // Spawn slightly higher
        collided: false,
        rotationIndex: 0,
      },
      holdPiece: null,
      nextQueue: queue,
      score: 0,
      level: 1,
      lines: 0,
      status: GameStatus.PLAYING,
      canHold: true,
    });
  }, [getNextPiece]);

  // Movement Helpers
  const move = (dir: number) => {
    if (!gameState.activePiece || gameState.status !== GameStatus.PLAYING) return;
    
    const { activePiece, grid } = gameState;
    const newPos = { x: activePiece.pos.x + dir, y: activePiece.pos.y };

    if (!checkCollision(activePiece.tetromino, grid, newPos)) {
      setGameState((prev) => ({
        ...prev,
        activePiece: { ...prev.activePiece!, pos: newPos },
      }));
    }
  };

  const hardDrop = () => {
    if (!gameState.activePiece || gameState.status !== GameStatus.PLAYING) return;

    let currentY = gameState.activePiece.pos.y;
    let cellsDropped = 0;
    
    // Calculate lowest point
    while (!checkCollision(gameState.activePiece.tetromino, gameState.grid, { x: gameState.activePiece.pos.x, y: currentY + 1 })) {
      currentY += 1;
      cellsDropped++;
    }

    const newScore = gameState.score + (cellsDropped * POINTS.HARD_DROP);
    
    // Update state to bottom and lock immediately
    setGameState((prev) => ({
        ...prev,
        score: newScore,
        activePiece: { ...prev.activePiece!, pos: { ...prev.activePiece!.pos, y: currentY } }
    }));
    
    // We force a lock on the next tick logic or call lock immediately.
    // Calling lockPiece logic directly is safer to avoid render race conditions.
    lockPiece({ x: gameState.activePiece.pos.x, y: currentY }, gameState.activePiece.tetromino);
  };

  const softDrop = () => {
    if (!gameState.activePiece || gameState.status !== GameStatus.PLAYING) return;
    const { activePiece, grid } = gameState;
    const newPos = { x: activePiece.pos.x, y: activePiece.pos.y + 1 };

    if (!checkCollision(activePiece.tetromino, grid, newPos)) {
      setGameState((prev) => ({
        ...prev,
        score: prev.score + POINTS.SOFT_DROP,
        activePiece: { ...prev.activePiece!, pos: newPos },
      }));
      return true; // Moved
    }
    return false; // Hit bottom
  };

  const rotate = (dir: 1 | -1) => {
    if (!gameState.activePiece || gameState.status !== GameStatus.PLAYING) return;
    
    const { activePiece, grid } = gameState;
    
    // O piece doesn't rotate
    if (activePiece.tetromino.type === TetrominoType.O) return;

    const currentShape = activePiece.tetromino.shape;
    const nextShape = rotateMatrix(currentShape, dir);
    
    const currentRotation = activePiece.rotationIndex;
    const nextRotation = (currentRotation + dir + 4) % 4; // Ensure positive 0-3

    // Determine SRS key (e.g., '0-1' or '3-2')
    const kickKey = `${currentRotation}-${nextRotation}`;
    const isI = activePiece.tetromino.type === TetrominoType.I;
    const kicks = isI ? SRS_KICKS.I[kickKey as keyof typeof SRS_KICKS.I] : SRS_KICKS.JLSTZ[kickKey as keyof typeof SRS_KICKS.JLSTZ];

    // Try all kicks
    for (const [offsetX, offsetY] of kicks) {
        // SRS Y is inverted relative to board row index (up is positive in SRS usually, but board Y increases down)
        // Standard SRS: Y+ is up. Our board: Y+ is down. 
        // So we negate the SRS Y offset.
        const targetPos = {
            x: activePiece.pos.x + offsetX,
            y: activePiece.pos.y - offsetY
        };

        const tempPiece = { ...activePiece.tetromino, shape: nextShape };
        
        if (!checkCollision(tempPiece, grid, targetPos)) {
            // Valid rotation found
            setGameState(prev => ({
                ...prev,
                activePiece: {
                    ...prev.activePiece!,
                    tetromino: tempPiece,
                    pos: targetPos,
                    rotationIndex: nextRotation
                }
            }));
            return;
        }
    }
  };

  const hold = () => {
    if (!gameState.canHold || !gameState.activePiece || gameState.status !== GameStatus.PLAYING) return;

    const currentTetromino = gameState.activePiece.tetromino;
    // Reset shape rotation to default when holding
    const defaultShape = TETROMINOS[currentTetromino.type];

    if (!gameState.holdPiece) {
        // First hold: move active to hold, spawn next
        const next = gameState.nextQueue[0];
        const newQueue = gameState.nextQueue.slice(1);
        newQueue.push(getNextPiece());

        setGameState(prev => ({
            ...prev,
            holdPiece: defaultShape,
            activePiece: {
                tetromino: next,
                pos: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: -1 },
                collided: false,
                rotationIndex: 0
            },
            nextQueue: newQueue,
            canHold: false
        }));
    } else {
        // Swap
        setGameState(prev => ({
            ...prev,
            holdPiece: defaultShape,
            activePiece: {
                tetromino: prev.holdPiece!,
                pos: { x: Math.floor(BOARD_WIDTH / 2) - 2, y: -1 },
                collided: false,
                rotationIndex: 0
            },
            canHold: false
        }));
    }
  };

  const lockPiece = (finalPos: {x: number, y: number}, finalShape: Tetromino) => {
    setGameState((prev) => {
        const newGrid = prev.grid.map((row) => [...row]);
        
        // 1. Lock the piece into the grid
        finalShape.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const boardY = y + finalPos.y;
                    const boardX = x + finalPos.x;
                    if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
                        newGrid[boardY][boardX] = { type: finalShape.type, locked: true };
                    }
                }
            });
        });

        // 2. Check for completed lines
        let rowsCleared = 0;
        const sweepedGrid = newGrid.reduce((acc, row) => {
            if (row.every((cell) => cell !== null && cell.locked)) {
                rowsCleared += 1;
                acc.unshift(Array(BOARD_WIDTH).fill(null)); // Add new empty row at top
            } else {
                acc.push(row);
            }
            return acc;
        }, [] as Grid);

        // 3. Scoring
        let points = 0;
        if (rowsCleared > 0) {
            const levelMultiplier = prev.level;
            if (rowsCleared === 1) points = POINTS.SINGLE * levelMultiplier;
            else if (rowsCleared === 2) points = POINTS.DOUBLE * levelMultiplier;
            else if (rowsCleared === 3) points = POINTS.TRIPLE * levelMultiplier;
            else if (rowsCleared === 4) points = POINTS.TETRIS * levelMultiplier;
        }

        const newLines = prev.lines + rowsCleared;
        const newLevel = Math.floor(newLines / 10) + 1;
        const newScore = prev.score + points;

        // 4. Spawn next piece
        const next = prev.nextQueue[0];
        const newQueue = prev.nextQueue.slice(1);
        newQueue.push(getNextPiece());

        // 5. Game Over Check
        // If the new piece collides immediately at spawn, game over
        const spawnPos = { x: Math.floor(BOARD_WIDTH / 2) - 2, y: -1 };
        if (checkCollision(next, sweepedGrid, spawnPos)) {
            return {
                ...prev,
                grid: sweepedGrid, // Show the final state
                status: GameStatus.GAMEOVER,
            };
        }

        return {
            ...prev,
            grid: sweepedGrid,
            score: newScore,
            lines: newLines,
            level: newLevel,
            activePiece: {
                tetromino: next,
                pos: spawnPos,
                collided: false,
                rotationIndex: 0
            },
            nextQueue: newQueue,
            canHold: true, // Reset hold capability
        };
    });
  };

  // Game Loop using requestAnimationFrame logic approach handled by useEffect
  useEffect(() => {
    if (gameState.status !== GameStatus.PLAYING) {
        cancelAnimationFrame(requestRef.current!);
        return;
    }

    const dropTime = Math.max(100, INITIAL_SPEED - (gameState.level - 1) * 100);

    const update = (time: number) => {
        if (!lastTimeRef.current) lastTimeRef.current = time;
        const deltaTime = time - lastTimeRef.current;
        lastTimeRef.current = time;

        dropCounterRef.current += deltaTime;

        if (dropCounterRef.current > dropTime) {
            // Gravity Tick
            if (gameState.activePiece) {
                const { activePiece, grid } = gameState;
                const newPos = { x: activePiece.pos.x, y: activePiece.pos.y + 1 };

                if (!checkCollision(activePiece.tetromino, grid, newPos)) {
                    // Fall down
                    setGameState(prev => ({
                        ...prev,
                        activePiece: { ...prev.activePiece!, pos: newPos }
                    }));
                } else {
                    // Lock
                    lockPiece(activePiece.pos, activePiece.tetromino);
                }
            }
            dropCounterRef.current = 0;
        }

        requestRef.current = requestAnimationFrame(update);
    };

    requestRef.current = requestAnimationFrame(update);

    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameState.status, gameState.activePiece, gameState.grid, gameState.level]);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (gameState.status !== GameStatus.PLAYING) return;
        
        switch(e.code) {
            case 'ArrowLeft':
                move(-1);
                break;
            case 'ArrowRight':
                move(1);
                break;
            case 'ArrowDown':
                softDrop();
                break;
            case 'ArrowUp':
                rotate(1); // Clockwise
                break;
            case 'KeyZ':
                rotate(-1); // Anti-clockwise
                break;
            case 'Space':
                hardDrop();
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
            case 'KeyC':
                hold();
                break;
            case 'Escape':
                setGameState(prev => ({...prev, status: GameStatus.PAUSED}));
                break;
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, move, rotate, softDrop, hardDrop, hold]);

  // Calculate Ghost Piece Position
  let ghostY = 0;
  if (gameState.activePiece && gameState.status === GameStatus.PLAYING) {
      const { activePiece, grid } = gameState;
      ghostY = activePiece.pos.y;
      while (!checkCollision(activePiece.tetromino, grid, { x: activePiece.pos.x, y: ghostY + 1 })) {
          ghostY += 1;
      }
  }

  return {
    gameState,
    setGameState,
    initGame,
    ghostY,
  };
};