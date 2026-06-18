import { useState, useEffect, RefObject } from 'react';

interface UseCameraProps {
  deviceId: string | null;
  videoRef: RefObject<HTMLVideoElement | null>;
  width?: number;
  height?: number;
  fps?: number;
}

export function useCamera({ deviceId, videoRef, width = 1280, height = 720, fps = 30 }: UseCameraProps) {
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    let currentStream: MediaStream | null = null;
    let mounted = true;

    const startCamera = async () => {
      if (!navigator.mediaDevices) return;
      
      try {
        if (currentStream) {
          currentStream.getTracks().forEach(track => track.stop());
        }

        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: deviceId ? { exact: deviceId } : undefined,
            width: { ideal: width },
            height: { ideal: height },
            frameRate: { ideal: fps }
          }
        };

        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        currentStream = newStream;
        
        if (mounted) {
          setStream(newStream);
          if (videoRef.current) {
            videoRef.current.srcObject = newStream;
          }
          setError(null);
        } else {
          newStream.getTracks().forEach(track => track.stop());
        }
      } catch (err: any) {
        if (mounted) {
          setError(err.message || 'Failed to start camera');
          setStream(null);
        }
      }
    };

    // Need a small delay or check to ensure we only restart on deliberate change
    startCamera();

    return () => {
      mounted = false;
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [deviceId, width, height, fps, videoRef]);

  return { stream, error };
}
