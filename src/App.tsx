import React, { useState, useCallback } from 'react';
import { PianoTilesGame } from './components/PianoTilesGame';
import { GameControls } from './components/GameControls';
import { soundEngine } from './audio';
import { Music2, ExternalLink, Keyboard } from 'lucide-react';

export default function App() {
  const [isMuted, setIsMuted] = useState(false);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  }, [isMuted]);

  const handleDownloadHtml = useCallback(() => {
    const link = document.createElement('a');
    link.href = '/piano_tiles.html';
    link.download = 'piano_tiles.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#12121a] text-slate-100 flex flex-col justify-between items-center px-3 py-3 sm:py-4 select-none">
      {/* Top Header Bar */}
      <header className="w-full max-w-[440px] flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <Music2 className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
              黑塊節奏 <span className="text-[10px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">節奏琴塊</span>
            </h1>
          </div>
        </div>

        <GameControls
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onDownloadHtml={handleDownloadHtml}
          onToggleFullscreen={handleToggleFullscreen}
        />
      </header>

      {/* Main Arcade Frame */}
      <main className="w-full flex-1 flex items-center justify-center relative">
        <PianoTilesGame />
      </main>

      {/* Bottom Footer Info */}
      <footer className="w-full max-w-[440px] mt-2 px-2 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-2">
          <Keyboard className="w-3.5 h-3.5 text-slate-400" />
          <span>電腦鍵盤支援：<strong className="text-slate-300">D F J K</strong> 或 <strong className="text-slate-300">1 2 3 4</strong></span>
        </div>

        <a
          href="/piano_tiles.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-400 transition-colors"
          title="以獨立原始單檔開啟"
        >
          <span>獨立單檔</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </footer>
    </div>
  );
}
