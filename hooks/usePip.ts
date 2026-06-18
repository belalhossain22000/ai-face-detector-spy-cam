import { useState, useCallback, RefObject, useEffect } from 'react';

declare global {
  interface Window {
    documentPictureInPicture?: any;
  }
}

export function usePip(
  videoRef: RefObject<HTMLVideoElement | null>, 
  personDetected: boolean = false, 
  smartPopupEnabled: boolean = false
) {
  const [isPip, setIsPip] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  const togglePip = useCallback(async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    
    try {
      // 1. Use Document Picture-in-Picture if available (Chrome 111+)
      if ('documentPictureInPicture' in window) {
        if (pipWindow) {
          pipWindow.close();
          return;
        }

        const dpip = await window.documentPictureInPicture.requestWindow({
          width: 360,
          height: 240,
        });

        // Setup container that looks like a dark terminal
        const container = document.createElement('div');
        container.style.width = '100%';
        container.style.height = '100%';
        container.style.backgroundColor = '#09090b'; // zinc-950
        container.style.display = 'flex';
        container.style.alignItems = 'center';
        container.style.justifyContent = 'center';
        container.style.overflow = 'hidden';
        container.style.position = 'relative';


        // Add fake terminal code behind the video to disguise it
        const fakeCode = document.createElement('div');
        fakeCode.innerHTML = `
          <div style="color: #71717a; background-color: rgba(0, 0, 0, 0.7); font-family: 'Courier New', monospace; font-size: 11px; line-height: 1.5; position: absolute; inset: 0; padding: 12px; pointer-events: none; white-space: pre-wrap; z-index: 20;">user@dev-machine:~/project$ npm run dev
> project@0.1.0 dev
> next dev

ready - started server on 0.0.0.0:3000, url: http://localhost:3000
event - compiled client and server successfully in 1250 ms (145 modules)
wait  - compiling...
event - compiled client and server successfully in 122 ms (145 modules)
[watch] build succeeded, watching for changes...</div>
        `;
        container.appendChild(fakeCode);

        // Create a new video element for the PiP window to avoid breaking React DOM
        const pipVideo = document.createElement('video');
        pipVideo.id = 'pip-video-feed';
        pipVideo.srcObject = video.srcObject;
        pipVideo.autoplay = true;
        pipVideo.playsInline = true;
        pipVideo.muted = true;
        pipVideo.style.width = '100%';
        pipVideo.style.height = '100%';
        pipVideo.style.objectFit = 'cover';
        pipVideo.style.position = 'relative';
        pipVideo.style.zIndex = '10';
        
        pipVideo.style.transition = 'opacity 0.7s ease-in-out';
        pipVideo.style.opacity = (smartPopupEnabled && !personDetected) ? '0' : '1';
        
        if (video.style.transform) {
          pipVideo.style.transform = video.style.transform;
        }

        container.appendChild(pipVideo);
        dpip.document.body.appendChild(container);
        dpip.document.body.style.margin = '0';
        dpip.document.body.style.backgroundColor = '#09090b';

        setPipWindow(dpip);
        setIsPip(true);

        dpip.addEventListener('pagehide', () => {
          setPipWindow(null);
          setIsPip(false);
        });

        return;
      }

      // 2. Fallback to standard Video Picture-in-Picture
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPip(false);
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
        setIsPip(true);
      }
    } catch (error) {
      console.error('PiP failed', error);
    }
  }, [videoRef, pipWindow]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onEnterPip = () => setIsPip(true);
    const onLeavePip = () => {
      // Don't override if Document PiP is active
      if (!pipWindow) {
        setIsPip(false);
      }
    };

    video.addEventListener('enterpictureinpicture', onEnterPip);
    video.addEventListener('leavepictureinpicture', onLeavePip);

    return () => {
      video.removeEventListener('enterpictureinpicture', onEnterPip);
      video.removeEventListener('leavepictureinpicture', onLeavePip);
    };
  }, [videoRef, pipWindow]);

  useEffect(() => {
    if (pipWindow && 'document' in pipWindow) {
      const pipVid = pipWindow.document.getElementById('pip-video-feed');
      if (pipVid) {
        if (smartPopupEnabled && !personDetected) {
          pipVid.style.opacity = '0';
        } else {
          pipVid.style.opacity = '1';
        }
      }
    }
  }, [personDetected, smartPopupEnabled, pipWindow]);

  const isSupported = typeof window !== 'undefined' && 
    ('documentPictureInPicture' in window || (typeof document !== 'undefined' && document.pictureInPictureEnabled));

  return { isPip, togglePip, isSupported };
}
