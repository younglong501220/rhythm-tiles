import React from 'react';
import { Music, Zap, Trophy } from 'lucide-react';

interface ScoreBoardProps {
  score: number;
  bestScore: number;
  speed: number;
  noteIndex: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  score,
  bestScore,
  speed,
  noteIndex,
}) => {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 pointer-events-none p-4 flex flex-col items-center select-none">
      {/* Top Status Badges */}
      <div className="w-full flex items-center justify-between text-xs font-medium text-slate-400 mb-1">
        <div className="flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-700/50">
          <Music className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          <span className="text-slate-200">給愛麗絲 Für Elise</span>
          <span className="text-pink-400/80 font-mono text-[10px]">#{noteIndex}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-900/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-700/50">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-300 font-mono text-[11px]">{speed.toFixed(1)}x</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-900/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-700/50">
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span className="text-slate-300 font-mono text-[11px]">{bestScore}</span>
          </div>
        </div>
      </div>

      {/* Main Score Display */}
      <div
        id="score-board"
        className="text-5xl md:text-6xl font-black text-rose-500 tracking-tight drop-shadow-[0_4px_16px_rgba(244,63,94,0.35)] transition-transform duration-75"
      >
        {score}
      </div>
    </header>
  );
};
