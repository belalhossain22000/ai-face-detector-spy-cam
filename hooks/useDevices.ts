import { useState, useEffect } from 'react';

export function useDevices() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const getDevices = async () => {
      try {
        let stream: MediaStream | null = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        } catch (e) {
          // Ignore, we will handle error below if enumerateDevices fails
        }

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = allDevices.filter(device => device.kind === 'videoinput');
        
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        
        if (mounted) {
          setDevices(videoDevices);
          setError(null);
        }
      } catch (err: any) {
        if (mounted) {
          setError(err.message || "Camera access denied");
        }
      }
    };
    
    getDevices();
    
    navigator.mediaDevices.addEventListener('devicechange', getDevices);
    return () => {
      mounted = false;
      navigator.mediaDevices.removeEventListener('devicechange', getDevices);
    };
  }, []);

  return { devices, error };
}
