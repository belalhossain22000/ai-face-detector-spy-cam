import { useEffect, useState, RefObject } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import * as blazeface from '@tensorflow-models/blazeface';

const CHECK_INTERVAL = 500;

interface UsePersonDetectionProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  minPersons: number;
}

export function usePersonDetection({ videoRef, enabled, minPersons }: UsePersonDetectionProps) {
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [personDetected, setPersonDetected] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let detector: blazeface.BlazeFaceModel | null = null;
    let animationFrameId: number;
    let lastCheckTime = 0;

    async function loadModel() {
      try {
        setIsModelLoading(true);
        await tf.ready();
        detector = await blazeface.load();
        
        if (isMounted) {
          setIsModelLoading(false);
          startDetection();
        }
      } catch (err) {
        console.error("Failed to load Face Detection model:", err);
        if (isMounted) setModelError("Failed to load AI model");
      }
    }

    async function startDetection() {
      if (!enabled || !detector) return;

      const detect = async (timestamp: number) => {
        if (!isMounted) return;

        if (videoRef.current && videoRef.current.readyState >= 2) {
          if (timestamp - lastCheckTime >= CHECK_INTERVAL) {
            try {
              const faces = await detector!.estimateFaces(videoRef.current, false);
              // Count how many faces were detected
              const hasPerson = faces.length >= minPersons;

              setPersonDetected(hasPerson);
              lastCheckTime = timestamp;
            } catch (err) {
              console.error("Detection error:", err);
            }
          }
        }
        
        if (enabled && isMounted) {
          animationFrameId = requestAnimationFrame(detect);
        }
      };

      animationFrameId = requestAnimationFrame(detect);
    }

    if (enabled) {
      loadModel();
    } else {
      setPersonDetected(false);
      setIsModelLoading(false);
    }

    return () => {
      isMounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [enabled, videoRef, minPersons]);

  return { personDetected, isModelLoading, modelError };
}
