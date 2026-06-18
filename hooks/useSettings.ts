import { useState, useEffect } from 'react';

export interface Resolution {
  width: number;
  height: number;
}

export interface Settings {
  selectedCameraId: string | null;
  resolution: Resolution;
  fps: number;
  opacity: number;
  motionSensitivity: number;
  mirrorMode: 'normal' | 'mirror' | 'flip';
  pipEnabled: boolean;
  theme: 'dark' | 'light';
  motionDetectionEnabled: boolean;
  smartPopupEnabled: boolean;
  zoomLevel: number;
  cameraPosition: 'front' | 'rear';
}

const defaultSettings: Settings = {
  selectedCameraId: null,
  resolution: { width: 1280, height: 720 },
  fps: 30,
  opacity: 100,
  motionSensitivity: 50,
  mirrorMode: 'normal',
  pipEnabled: false,
  theme: 'dark',
  motionDetectionEnabled: true,
  smartPopupEnabled: true,
  zoomLevel: 100,
  cameraPosition: 'front',
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('rearview_settings');
    if (saved) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      } catch (e) {
        console.error("Failed to parse settings", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('rearview_settings', JSON.stringify(next));
      return next;
    });
  };

  return { settings, updateSettings, isLoaded };
}
