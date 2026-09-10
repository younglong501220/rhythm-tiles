import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FUR_ELISE_MELODY, soundEngine } from '../audio';
import { TileRow, GameState } from '../types';
import { ScoreBoard } from './ScoreBoard';
import { StartScreen } from './StartScreen';
import { GameOverModal } from './GameOverModal';

const COLS = 4;
const ROWS_VISIBLE = 4;
const KEY_MAP: Record<string, number> = {
  // Letters
  d: 0,
  D: 0,
  f: 1,
  F: 1,
  j: 2,
  J: 2,
  k: 3,
  K: 3,
  // Alternative key letters (A S D F or Z X C V)
  a: 0,
  A: 0,
  s: 1,
  S: 1,
  z: 0,
  Z: 0,
  x: 1,
  X: 1,
  c: 2,
  C: 2,
  v: 3,
  V: 3,
  // Numbers
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
};

interface PianoTilesGameProps {
  onScoreChange?: (score: number) => void;
}

export const PianoTilesGame: React.FC<PianoTilesGameProps> = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Game state
  const [gameState, setGameState] = useState<GameState>('idle');
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('piano_best_score');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });
  const [isNewHigh, setIsNewHigh] = useState<boolean>(false);
  const [currentSpeed, setCurrentSpeed] = useState<number>(3.8);
  const [noteIndex, setNoteIndex] = useState<number>(0);

  // Internal mutable game loop references
  const rowsRef = useRef<TileRow[]>([]);
  const isPlayingRef = useRef<boolean>(false);
  const scoreRef = useRef<number>(0);
  const speedRef = useRef<number>(3.8);
  const noteIndexRef = useRef<number>(0);
  const animFrameIdRef = useRef<number | null>(null);
  const rowIdCounterRef = useRef<number>(0);
  const ignoreInputUntilRef = useRef<number>(0);
  const lastTouchTimeRef = useRef<number>(0);

  // Ripple effects for rewarding tactile response
  const ripplesRef = useRef<Array<{ x: number; y: number; r: number; maxR: number; alpha: number }>>([]);

  // Create single row
  const createRow = useCallback((y: number, isStart: boolean = false): TileRow => {
    const blackCol = Math.floor(Math.random() * COLS);
    rowIdCounterRef.current += 1;
    return {
      id: rowIdCounterRef.current,
      y,
      blackCol,
      clicked: false,
      failedCol: null,
      isStartTile: isStart,
    };
  }, []);

  // Update canvas sizing with high-DPI support
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.resetTransform?.();
      ctx.scale(dpr, dpr);
    }
  }, []);

  // Draw frame
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    const colWidth = width / COLS;
    const rowHeight = height / ROWS_VISIBLE;

    ctx.clearRect(0, 0, width, height);

    // Draw rows & tiles
    const rows = rowsRef.current;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      for (let col = 0; col < COLS; col++) {
        const x = col * colWidth;

        if (col === row.blackCol) {
          if (row.clicked) {
            // Clicked black tile: soft muted slate with smooth gradient
            const clickedGrad = ctx.createLinearGradient(x, row.y, x, row.y + rowHeight);
            clickedGrad.addColorStop(0, '#94a3b8');
            clickedGrad.addColorStop(1, '#cbd5e1');
            ctx.fillStyle = clickedGrad;
          } else {
            // Active black tile: deep glossy piano black
            const blackGrad = ctx.createLinearGradient(x, row.y, x, row.y + rowHeight);
            blackGrad.addColorStop(0, '#0f172a');
            blackGrad.addColorStop(0.5, '#1e293b');
            blackGrad.addColorStop(1, '#0f172a');
            ctx.fillStyle = blackGrad;
          }
        } else if (col === row.failedCol) {
          // Wrong white tile tapped -> intense warning red
          ctx.fillStyle = '#ef4444';
        } else {
          // Normal white tile
          ctx.fillStyle = '#ffffff';
        }

        ctx.fillRect(x, row.y, colWidth, rowHeight);

        // Subtile glossy top highlight on unclicked black tiles
        if (col === row.blackCol && !row.clicked) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.fillRect(x, row.y, colWidth, 4);

          // If this is the starting tile and not clicked yet, draw "開始 / START" label
          if (row.isStartTile) {
            ctx.save();
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(251, 191, 36, 0.5)';
            ctx.shadowBlur = 8;
            ctx.fillText('開始', x + colWidth / 2, row.y + rowHeight / 2 - 8);
            ctx.font = 'bold 11px monospace';
            ctx.fillStyle = '#fef08a';
            ctx.fillText('START', x + colWidth / 2, row.y + rowHeight / 2 + 12);
            ctx.restore();
          }
        }

        // Separator grid lines
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, row.y, colWidth, rowHeight);
      }
    }

    // Draw ripples
    const ripples = ripplesRef.current;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 63, 94, ${rp.alpha})`;
      ctx.fill();

      rp.r += (rp.maxR - rp.r) * 0.2 + 1;
      rp.alpha *= 0.85;

      if (rp.alpha < 0.02) {
        ripples.splice(i, 1);
      }
    }

    // Draw subtle column guides and keys at the bottom
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const keyLabels = ['D / 1', 'F / 2', 'J / 3', 'K / 4'];

    for (let col = 0; col < COLS; col++) {
      const x = col * colWidth + colWidth / 2;
      const y = height - 14;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.fillText(keyLabels[col], x, y);
    }
  }, []);

  // Play next note of Für Elise
  const playNextNote = useCallback(() => {
    const melodyIndex = noteIndexRef.current % FUR_ELISE_MELODY.length;
    const freq = FUR_ELISE_MELODY[melodyIndex];
    soundEngine.playNote(freq);
    noteIndexRef.current += 1;
    setNoteIndex(noteIndexRef.current);
  }, []);

  // Game over logic
  const handleGameOver = useCallback(() => {
    isPlayingRef.current = false;
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    const currentFinalScore = scoreRef.current;
    let currentBest = 0;
    try {
      const saved = localStorage.getItem('piano_best_score');
      currentBest = saved ? parseInt(saved, 10) : 0;
    } catch {
      currentBest = 0;
    }

    const newBest = Math.max(currentFinalScore, currentBest);
    const brokeRecord = currentFinalScore > currentBest;

    try {
      localStorage.setItem('piano_best_score', newBest.toString());
    } catch {
      // ignore localstorage error
    }

    setBestScore(newBest);
    setIsNewHigh(brokeRecord);
    setGameState('gameover');
  }, []);

  // Main animation / update loop
  const updateLoop = useCallback(() => {
    if (!isPlayingRef.current) return;

    const container = containerRef.current;
    if (!container) return;

    const height = container.clientHeight;
    const rowHeight = height / ROWS_VISIBLE;
    const speed = speedRef.current;

    const rows = rowsRef.current;

    // Move all rows down
    for (let i = 0; i < rows.length; i++) {
      rows[i].y += speed;
    }

    // Check rows that scrolled out of bounds at bottom
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row.y >= height) {
        if (!row.clicked) {
          // Missed black tile!
          soundEngine.playErrorTone();
          draw();
          handleGameOver();
          return;
        }

        // Remove the fallen row and append a new row at top
        rows.splice(i, 1);
        const topRowY = rows.length > 0 ? rows[rows.length - 1].y : 0;
        rows.push(createRow(topRowY - rowHeight));
        i--;
      }
    }

    draw();
    animFrameIdRef.current = requestAnimationFrame(updateLoop);
  }, [createRow, draw, handleGameOver]);

  // Prepare game (enter 'ready' state with the start tile at bottom, NOT scrolling yet)
  const prepareGame = useCallback(() => {
    soundEngine.init();

    const container = containerRef.current;
    if (!container) return;

    resizeCanvas();
    const height = container.clientHeight;
    const rowHeight = height / ROWS_VISIBLE;

    // Reset scores & speed
    scoreRef.current = 0;
    speedRef.current = 3.2;
    noteIndexRef.current = 0;
    ripplesRef.current = [];
    rowsRef.current = [];

    // Cooldown to ignore any bleed-through clicks from the Start button
    ignoreInputUntilRef.current = Date.now() + 250;

    setScore(0);
    setCurrentSpeed(3.2);
    setNoteIndex(0);
    setIsNewHigh(false);

    // Row 0 is at the bottom (height - rowHeight), marked as start tile
    rowsRef.current.push(createRow(height - rowHeight, true));

    // Remaining rows above it
    for (let i = 1; i < ROWS_VISIBLE + 3; i++) {
      rowsRef.current.push(createRow(height - (i + 1) * rowHeight, false));
    }

    isPlayingRef.current = false;
    setGameState('ready');

    draw();

    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  }, [createRow, draw, resizeCanvas]);

  // Trigger ripple effect
  const triggerRipple = useCallback((x: number, y: number) => {
    ripplesRef.current.push({
      x,
      y,
      r: 10,
      maxR: 70,
      alpha: 0.5,
    });
  }, []);

  // Process column input for both click/touch and keyboard
  const processColumnInput = useCallback(
    (targetCol: number, rippleX?: number, rippleY?: number) => {
      if (Date.now() < ignoreInputUntilRef.current) return;
      if (targetCol < 0 || targetCol >= COLS) return;

      const container = containerRef.current;
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      const colWidth = width / COLS;
      const rowHeight = height / ROWS_VISIBLE;

      const rows = rowsRef.current;

      // Find the lowest unclicked row (the exact next note to play)
      let targetRow: TileRow | null = null;
      let maxY = -Infinity;

      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (!r.clicked && r.y > maxY) {
          maxY = r.y;
          targetRow = r;
        }
      }

      if (!targetRow) return;

      const rx = rippleX ?? (targetCol * colWidth + colWidth / 2);
      const ry = rippleY ?? (targetRow.y + rowHeight / 2);

      // In 'ready' state: waiting for player to tap the start tile
      if (!isPlayingRef.current) {
        if (targetCol === targetRow.blackCol) {
          targetRow.clicked = true;
          scoreRef.current = 1;
          setScore(1);

          playNextNote();
          triggerRipple(rx, ry);

          isPlayingRef.current = true;
          setGameState('playing');
          draw();

          if (animFrameIdRef.current) {
            cancelAnimationFrame(animFrameIdRef.current);
          }
          animFrameIdRef.current = requestAnimationFrame(updateLoop);
        }
        // In ready state, ignore accidental taps on other columns
        return;
      }

      // In actively 'playing' state:
      if (targetCol === targetRow.blackCol) {
        // Hit the correct black tile!
        targetRow.clicked = true;
        scoreRef.current += 1;
        const newScore = scoreRef.current;
        setScore(newScore);

        playNextNote();
        triggerRipple(rx, ry);

        // Progressive speed ramp
        const newSpeed = 3.2 + Math.min(8.5, Math.floor(newScore / 4) * 0.3);
        speedRef.current = newSpeed;
        setCurrentSpeed(newSpeed);
        draw();
      } else {
        // Tapped wrong column (white tile)!
        targetRow.failedCol = targetCol;
        soundEngine.playErrorTone();
        draw();
        handleGameOver();
      }
    },
    [draw, handleGameOver, playNextNote, triggerRipple, updateLoop]
  );

  // Handle tap on coordinate
  const handleTap = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = canvas.getBoundingClientRect();
      const clickX = clientX - rect.left;
      const clickY = clientY - rect.top;

      // Ignore accidental taps on the very top header area
      if (clickY < 45 && isPlayingRef.current) return;

      const width = container.clientWidth;
      const colWidth = width / COLS;
      const clickedCol = Math.floor(clickX / colWidth);

      processColumnInput(clickedCol, clickX, clickY);
    },
    [processColumnInput]
  );

  // Handle keyboard input (D, F, J, K or 1, 2, 3, 4)
  const handleColumnPress = useCallback(
    (targetCol: number) => {
      processColumnInput(targetCol);
    },
    [processColumnInput]
  );

  // Keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Space or Enter to restart when gameover or idle
      if (e.code === 'Space' || e.key === 'Enter') {
        if (gameState === 'idle' || gameState === 'gameover') {
          e.preventDefault();
          prepareGame();
          return;
        }
      }

      // Column buttons
      if ((gameState === 'ready' || gameState === 'playing') && KEY_MAP[e.key] !== undefined) {
        e.preventDefault();
        handleColumnPress(KEY_MAP[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleColumnPress, prepareGame]);

  // Window resize observer
  useEffect(() => {
    const handleResize = () => {
      resizeCanvas();
      draw();
    };

    window.addEventListener('resize', handleResize);
    const observer = new ResizeObserver(() => {
      handleResize();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Initial resize
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [draw, resizeCanvas]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, []);

  return (
    <div
      id="game-container"
      ref={containerRef}
      className="relative w-full max-w-[420px] h-[92vh] max-h-[740px] bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.65)] overflow-hidden border border-slate-800/80 select-none flex flex-col justify-center"
    >
      {/* Score Header */}
      <ScoreBoard
        score={score}
        bestScore={bestScore}
        speed={currentSpeed}
        noteIndex={noteIndex}
      />

      {/* Ready Hint Banner */}
      {gameState === 'ready' && (
        <div className="absolute top-20 left-0 right-0 z-20 flex justify-center pointer-events-none animate-bounce">
          <div className="bg-amber-500/90 text-slate-950 font-bold text-xs px-3.5 py-1.5 rounded-full shadow-lg border border-amber-300">
            👇 點擊底部「開始」黑塊啟動演奏！
          </div>
        </div>
      )}

      {/* Canvas Layer */}
      <canvas
        id="gameCanvas"
        ref={canvasRef}
        className="block w-full h-full cursor-pointer touch-none"
        onMouseDown={(e) => {
          e.preventDefault();
          if (Date.now() - lastTouchTimeRef.current < 450) return;
          handleTap(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          lastTouchTimeRef.current = Date.now();
          const touch = e.changedTouches[0];
          if (touch) {
            handleTap(touch.clientX, touch.clientY);
          }
        }}
      />

      {/* Start Screen Overlay */}
      {gameState === 'idle' && (
        <StartScreen
          bestScore={bestScore}
          onStart={() => {
            prepareGame();
          }}
        />
      )}

      {/* Game Over Screen Overlay */}
      {gameState === 'gameover' && (
        <GameOverModal
          score={score}
          bestScore={bestScore}
          isNewHigh={isNewHigh}
          onRestart={() => {
            prepareGame();
          }}
        />
      )}
    </div>
  );
};
