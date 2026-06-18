"use client";

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSettings } from '@/hooks/useSettings';
import { useDevices } from '@/hooks/useDevices';
import { useCamera } from '@/hooks/useCamera';
import { usePersonDetection } from '@/hooks/usePersonDetection';
import { usePip } from '@/hooks/usePip';
import { useKeyboard } from '@/hooks/useKeyboard';
import { StatusBadge } from '@/components/StatusBadge';
import { MotionIndicator } from '@/components/MotionIndicator';
import { ControlBar } from '@/components/ControlBar';
import { SettingsDrawer } from '@/components/SettingsDrawer';

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { settings, updateSettings, isLoaded } = useSettings();
  const { devices, error: deviceError } = useDevices();
  const { stream, error: cameraError } = useCamera({
    deviceId: settings.selectedCameraId,
    videoRef,
    width: settings.resolution.width,
    height: settings.resolution.height,
    fps: settings.fps
  });

  const { personDetected, isModelLoading } = usePersonDetection({
    videoRef,
    enabled: settings.motionDetectionEnabled,
    minPersons: settings.cameraPosition === 'front' ? 2 : 1
  });

  const { isPip, togglePip, isSupported: isPipSupported } = usePip(
    videoRef,
    personDetected,
    settings.smartPopupEnabled
  );

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Keyboard Shortcuts
  useKeyboard({
    'o': () => setIsSettingsOpen(true),
    's': () => takeScreenshot(),
    'f': () => toggleFullscreen(),
    'm': () => cycleMirrorMode(),
    'p': () => togglePip(),
    'space': () => togglePause(),
  });

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.error("Fullscreen failed:", err);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const cycleMirrorMode = () => {
    const modes = ['normal', 'mirror', 'flip'] as const;
    const nextIndex = (modes.indexOf(settings.mirrorMode) + 1) % modes.length;
    updateSettings({ mirrorMode: modes[nextIndex] });
  };

  const togglePause = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPaused(false);
    } else {
      videoRef.current.pause();
      setIsPaused(true);
    }
  };

  const takeScreenshot = useCallback(() => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (settings.mirrorMode === 'mirror') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      } else if (settings.mirrorMode === 'flip') {
        ctx.translate(0, canvas.height);
        ctx.scale(1, -1);
      }

      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const link = document.createElement('a');
      link.download = `rearview-${new Date().getTime()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  }, [settings.mirrorMode]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!isLoaded) return null;

  const transformStyle =
    (settings.mirrorMode === 'mirror' ? 'scaleX(-1) ' :
      settings.mirrorMode === 'flip' ? 'scaleY(-1) ' : '') +
    `scale(${settings.zoomLevel / 100})`;

  // Smart Auto Pop-up Opacity Logic
  let containerOpacity = settings.opacity / 100;

  // Reveal if person detected, OR if hovered, OR if settings is open
  if (settings.smartPopupEnabled && !personDetected && !isHovered && !isSettingsOpen) {
    containerOpacity = 0;
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white overflow-hidden flex items-center justify-center p-4 font-sans select-none">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800/30 via-zinc-950 to-zinc-950 pointer-events-none" />

      <motion.div
        drag={!isFullscreen}
        dragMomentum={false}
        dragElastic={0.1}
        ref={containerRef}
        animate={{ opacity: containerOpacity }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className={`group relative z-10 flex flex-col bg-zinc-950/80 backdrop-blur-2xl border border-white/10 shadow-2xl transition-[border-radius,background] duration-300 ${isFullscreen
            ? 'w-full h-full rounded-none border-none'
            : 'w-[640px] h-[360px] min-w-[320px] min-h-[180px] rounded-3xl overflow-hidden resize cursor-move'
          }`}
      >
        <StatusBadge
          fps={settings.fps}
          isConnecting={!stream && !deviceError && !cameraError}
          error={deviceError || cameraError}
        />

        {settings.motionDetectionEnabled && (
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-zinc-900/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-zinc-700/50 shadow-lg">
            {isModelLoading ? (
              <span className="text-xs font-medium text-white/90 animate-pulse">Loading AI...</span>
            ) : (
              <MotionIndicator detected={personDetected} />
            )}
          </div>
        )}

        <div className="w-full h-full relative overflow-hidden pointer-events-none rounded-[inherit]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ transform: transformStyle }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-300"
          />
          {isPaused && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-none">
              <span className="text-white font-medium text-lg tracking-widest uppercase bg-black/50 px-4 py-2 rounded-xl">Paused</span>
            </div>
          )}
        </div>

        <ControlBar
          onScreenshot={takeScreenshot}
          onTogglePip={togglePip}
          onToggleFullscreen={toggleFullscreen}
          onOpenSettings={() => setIsSettingsOpen(true)}
          isFullscreen={isFullscreen}
          isPipSupported={isPipSupported}
          isPip={isPip}
        />
      </motion.div>

      <SettingsDrawer
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={settings}
        updateSettings={updateSettings}
        devices={devices}
      />
    </main>
  );
}
