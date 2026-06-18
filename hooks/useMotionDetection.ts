import { useEffect, useState, RefObject } from 'react';

interface UseMotionDetectionProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  sensitivity: number; // 0-100
}

export function useMotionDetection({ videoRef, enabled, sensitivity }: UseMotionDetectionProps) {
  const [motionDetected, setMotionDetected] = useState(false);
  const [motionHistory, setMotionHistory] = useState<{ time: Date }[]>([]);

  useEffect(() => {
    if (!enabled || !videoRef.current) {
      setMotionDetected(false);
      return;
    }

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    let previousFrameData: Uint8ClampedArray | null = null;
    let animationFrameId: number;
    let lastCheckTime = 0;
    
    // Process at 10fps for performance
    const CHECK_INTERVAL = 100; 

    const checkMotion = (timestamp: number) => {
      if (timestamp - lastCheckTime >= CHECK_INTERVAL && video.videoWidth > 0 && !video.paused) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          // Downscale for performance
          canvas.width = Math.max(160, video.videoWidth / 4);
          canvas.height = Math.max(120, video.videoHeight / 4);
        }

        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;
          
          if (previousFrameData) {
            let diffCount = 0;
            // Compare pixels
            for (let i = 0; i < data.length; i += 4) {
              const rDiff = Math.abs(data[i] - previousFrameData[i]);
              const gDiff = Math.abs(data[i + 1] - previousFrameData[i + 1]);
              const bDiff = Math.abs(data[i + 2] - previousFrameData[i + 2]);
              
              if (rDiff + gDiff + bDiff > 50) {
                diffCount++;
              }
            }
            
            const totalPixels = data.length / 4;
            const percentageDiff = (diffCount / totalPixels) * 100;
            
            // Map sensitivity (0-100) to threshold (higher sensitivity = lower threshold)
            // 0 -> ~20% diff needed
            // 100 -> ~1% diff needed
            const threshold = Math.max(1, 20 - (sensitivity * 0.19));

            if (percentageDiff > threshold) {
              setMotionDetected(true);
              setMotionHistory(prev => {
                const now = new Date();
                // Prevent flooding
                if (prev.length > 0 && now.getTime() - prev[0].time.getTime() < 5000) {
                  return prev;
                }
                return [{ time: now }, ...prev].slice(0, 50);
              });
            } else {
              setMotionDetected(false);
            }
          }
          
          previousFrameData = new Uint8ClampedArray(data);
        }
        lastCheckTime = timestamp;
      }
      
      animationFrameId = requestAnimationFrame(checkMotion);
    };

    const handlePlay = () => {
      animationFrameId = requestAnimationFrame(checkMotion);
    };

    video.addEventListener('play', handlePlay);
    if (!video.paused) {
      handlePlay();
    }

    return () => {
      video.removeEventListener('play', handlePlay);
      cancelAnimationFrame(animationFrameId);
    };
  }, [enabled, videoRef, sensitivity]);

  return { motionDetected, motionHistory };
}
