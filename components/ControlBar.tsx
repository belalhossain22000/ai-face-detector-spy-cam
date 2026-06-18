import React from 'react';
import { Maximize, Minimize, Settings as SettingsIcon, PictureInPicture, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ControlBarProps {
  onScreenshot: () => void;
  onTogglePip: () => void;
  onToggleFullscreen: () => void;
  onOpenSettings: () => void;
  isFullscreen: boolean;
  isPipSupported: boolean;
  isPip: boolean;
}

export function ControlBar({
  onScreenshot,
  onTogglePip,
  onToggleFullscreen,
  onOpenSettings,
  isFullscreen,
  isPipSupported,
  isPip
}: ControlBarProps) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/60 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl z-20 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
      <Button variant="ghost" size="icon" onClick={onScreenshot} title="Screenshot (S)" className="text-white hover:bg-white/20 rounded-xl">
        <Download className="w-5 h-5" />
      </Button>
      {isPipSupported && (
        <Button variant="ghost" size="icon" onClick={onTogglePip} title="Picture in Picture (P)" className="text-white hover:bg-white/20 rounded-xl">
          <PictureInPicture className="w-5 h-5" />
        </Button>
      )}
      <Button variant="ghost" size="icon" onClick={onToggleFullscreen} title="Fullscreen (F)" className="text-white hover:bg-white/20 rounded-xl">
        {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
      </Button>
      <div className="w-px h-6 bg-white/20 mx-1" />
      <Button variant="ghost" size="icon" onClick={onOpenSettings} title="Settings (O)" className="text-white hover:bg-white/20 rounded-xl">
        <SettingsIcon className="w-5 h-5" />
      </Button>
    </div>
  );
}
