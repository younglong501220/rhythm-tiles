import React from 'react';
import { Play, Music, Trophy, MousePointer2, Smartphone, Keyboard } from 'lucide-react';

interface StartScreenProps {
  bestScore: number;
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ bestScore, onStart }) => {
  return (
    <div
      id="start-screen"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-white bg-slate-950/80 backdrop-blur-md select-none transition-all duration-300"
    >
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-600 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/30 mb-5 ring-1 ring-rose-400/40 animate-bounce">
        <Music className="w-8 h-8 text-white" />
      </div>

      <h1 className="text-3xl sm:text-4xl font-black tracking-wider text-center text-white mb-2">
        別踩白塊兒
      </h1>
      <p className="text-sm sm:text-base text-slate-300 font-medium text-center mb-6 max-w-xs">
        點擊黑塊，即時彈奏《給愛麗絲》美妙鋼琴曲！
      </p>

      {/* Control methods info */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-xs mb-8 bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-center text-xs text-slate-400">
        <div className="flex flex-col items-center gap-1">
          <MousePointer2 className="w-4 h-4 text-cyan-400" />
          <span>滑鼠點擊</span>
        </div>
        <div className="flex flex-col items-center gap-1 border-x border-slate-800">
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span>觸控點擊</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <Keyboard className="w-4 h-4 text-amber-400" />
          <span>D F J K 鍵</span>
        </div>
      </div>

      {bestScore > 0 && (
        <div className="flex items-center gap-2 text-sm text-amber-300/90 font-medium mb-6 bg-amber-500/10 border border-amber-500/20 px-4 py-1.5 rounded-full">
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>歷史最高紀錄：<strong className="font-mono text-base">{bestScore}</strong></span>
        </div>
      )}

      <button
        id="start-btn"
        onClick={(e) => {
          e.stopPropagation();
          onStart();
        }}
        className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 text-lg font-bold text-white transition-all duration-200 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full shadow-lg shadow-rose-500/40 hover:shadow-rose-500/60 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <Play className="w-5 h-5 fill-current" />
        <span>開始遊戲</span>
      </button>

      <span className="text-slate-500 text-xs mt-3">也可以按下「空白鍵 (Space)」開始</span>
    </div>
  );
};
