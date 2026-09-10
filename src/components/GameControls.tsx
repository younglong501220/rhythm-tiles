import React from 'react';
import { Volume2, VolumeX, Maximize2, Download, Info } from 'lucide-react';

interface GameControlsProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onDownloadHtml: () => void;
  onToggleFullscreen: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  isMuted,
  onToggleMute,
  onDownloadHtml,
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

      <button
        onClick={onDownloadHtml}
        title="下載原始單檔 piano_tiles.html"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition-colors text-xs font-medium cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-pink-400" />
        <span className="hidden sm:inline">下載 HTML 單檔</span>
      </button>
    </div>
  );
};
