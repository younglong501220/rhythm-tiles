import React from 'react';
import { RotateCcw, Trophy, Award, Sparkles } from 'lucide-react';

interface GameOverModalProps {
  score: number;
  bestScore: number;
  isNewHigh: boolean;
  onRestart: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  isNewHigh,
  onRestart,
}) => {
  return (
    <div
      id="game-over-screen"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-white bg-slate-950/85 backdrop-blur-md select-none transition-all duration-300 animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        {isNewHigh ? (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-3 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>新紀錄誕生！</span>
          </div>
        ) : null}

        <h1 className="text-3xl sm:text-4xl font-black tracking-wider text-rose-500 mb-6 drop-shadow-[0_2px_10px_rgba(244,63,94,0.4)]">
          GAME OVER
        </h1>

        {/* Score cards */}
        <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-5 mb-6 shadow-2xl flex flex-col items-center">
          <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
            本次得分
          </span>
          <p
            id="final-score"
            className="text-5xl font-black text-white font-mono tracking-tight mb-4"
          >
            {score}
          </p>

          <div className="w-full pt-3 border-t border-slate-800/80 flex items-center justify-between text-sm">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>歷史最高</span>
            </div>
            <p id="best-score" className="font-mono font-bold text-amber-400 text-lg">
              {bestScore}
            </p>
          </div>

          {score > 0 && (
            <div className="w-full pt-2 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-slate-400" />
                <span>演奏音符數</span>
              </div>
              <span className="font-mono text-slate-400">{score} 個音符</span>
            </div>
          )}
        </div>

        <button
          id="restart-btn"
          onClick={(e) => {
            e.stopPropagation();
            onRestart();
          }}
          className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 text-lg font-bold text-white transition-all duration-200 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full shadow-lg shadow-rose-500/40 hover:shadow-rose-500/60 hover:scale-105 active:scale-95 cursor-pointer"
        >
          <RotateCcw className="w-5 h-5 transition-transform group-hover:-rotate-45 duration-200" />
          <span>再試一次</span>
        </button>

        <span className="text-slate-500 text-xs mt-3">按「空白鍵」或「Enter」快速重新開始</span>
      </div>
    </div>
  );
};
