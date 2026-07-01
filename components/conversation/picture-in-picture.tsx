'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface PictureInPictureProps {
  videoElementId: string;
}

declare global {
  interface Window {
    documentPictureInPicture?: {
      requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
    };
  }
}

export function PictureInPicture({ videoElementId }: PictureInPictureProps) {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  useEffect(() => {
    // Document PiP is Chromium 116+ only
    setSupported(typeof window !== 'undefined' && 'documentPictureInPicture' in window);
  }, []);

  async function enterPiP() {
    if (!window.documentPictureInPicture) return;

    const videoEl = document.getElementById(videoElementId) as HTMLVideoElement | null;
    if (!videoEl) return;

    try {
      const pip = await window.documentPictureInPicture.requestWindow({ width: 400, height: 300 });
      setPipWindow(pip);
      setActive(true);

      // Clone the video into the PiP window
      const clonedVideo = videoEl.cloneNode(true) as HTMLVideoElement;
      clonedVideo.srcObject = videoEl.srcObject;
      clonedVideo.style.cssText = 'width:100%;height:100%;object-fit:cover;';
      pip.document.body.style.cssText = 'margin:0;background:#000;';
      pip.document.body.appendChild(clonedVideo);
      clonedVideo.play().catch(err => console.warn('PiP video autoplay blocked:', err));

      pip.addEventListener('pagehide', () => {
        setActive(false);
        setPipWindow(null);
      });
    } catch (err) {
      console.error('PiP failed:', err);
    }
  }

  function exitPiP() {
    pipWindow?.close();
    setActive(false);
    setPipWindow(null);
  }

  if (!supported) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className={`size-2 rounded-full ${active ? 'bg-green-500' : 'bg-gray-300'}`} />
        <span className="text-xs text-gray-500 font-medium">Picture-in-Picture</span>
        {active && <span className="text-xs text-green-600 ml-auto">✓ Active</span>}
      </div>
      <Button
        id="pip-btn"
        variant="primary"
        size="sm"
        onClick={active ? exitPiP : enterPiP}
        className="w-full"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-3.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
        </svg>
        {active ? 'Exit PiP' : 'Enter PiP'}
      </Button>
    </div>
  );
}
