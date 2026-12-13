import React from 'react';
import { Volume2, VolumeX, Maximize2, Info } from 'lucide-react';

interface GameControlsProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  isMuted,
  onToggleMute,
  onToggleFullscreen,
}) => {
  return (
    <div className="flex items-center gap-2 text-slate-400">
      <button
        onClick={onToggleMute}
        title={isMuted ? '取消靜音' : '靜音'}
        className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
        aria-label="Toggle Sound"
      >
        {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
      </button>

      <button
        onClick={onToggleFullscreen}
        title="全螢幕"
        className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors cursor-pointer"
        aria-label="Fullscreen"
      >
        <Maximize2 className="w-4 h-4" />
      </button>

    </div>
  );
};
