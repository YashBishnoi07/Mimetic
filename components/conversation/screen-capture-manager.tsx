'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type DailyIframe from '@daily-co/daily-js';
import { appendContext, respondAs } from '@/lib/tavus/interactions';

type CallObject = ReturnType<typeof DailyIframe.createCallObject>;

interface UseScreenCaptureOptions {
  callObject: CallObject | null;
  conversationId: string;
  docNamespace: string;
  personaId: string;
  isSpeaking: boolean;
  intervalMs?: number;
  onStatusChange?: (active: boolean) => void;
}

export function useScreenCapture({
  callObject,
  conversationId,
  docNamespace,
  personaId,
  isSpeaking,
  intervalMs = 10000,
  onStatusChange,
}: UseScreenCaptureOptions) {
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevScreenStateRef = useRef<string | null>(null);
  const isSpeakingRef = useRef(isSpeaking);
  const [active, setActive] = useState(false);

  // Keep ref in sync so the interval closure always reads the latest value without re-creating the interval
  useEffect(() => { isSpeakingRef.current = isSpeaking; }, [isSpeaking]);

  function captureFrame(): string | null {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.7);
  }

  const runAnalysis = useCallback(async () => {
    const frame = captureFrame();
    if (!frame || !callObject) return;

    try {
      const res = await fetch('/api/screen-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: frame,
          personaId,
          docNamespace,
          previousScreenState: prevScreenStateRef.current,
        }),
      });

      if (!res.ok) return;

      const { screenState, contextBlock, changed } = await res.json() as {
        screenState: string;
        contextBlock: string;
        changed: boolean;
      };

      appendContext(callObject, conversationId, contextBlock);

      // Only trigger spoken response on a meaningful state change and only when the replica is not mid-sentence
      if (changed && !isSpeakingRef.current) {
        respondAs(callObject, conversationId, `I can see your screen has changed. ${contextBlock}`);
      }

      prevScreenStateRef.current = screenState;
    } catch {
      // Network errors are swallowed — next cycle will retry
    }
  }, [callObject, conversationId, docNamespace, personaId]);

  function stopCapture() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    prevScreenStateRef.current = null;
    setActive(false);
    onStatusChange?.(false);
  }

  async function startCapture() {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      streamRef.current = stream;

      if (!videoRef.current) {
        videoRef.current = document.createElement('video');
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        videoRef.current.autoplay = true;
        // Some browsers require the video to be in the DOM to decode frames
        videoRef.current.style.position = 'absolute';
        videoRef.current.style.opacity = '0';
        videoRef.current.style.pointerEvents = 'none';
        document.body.appendChild(videoRef.current);
      }
      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
      }

      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play().catch(console.error);
      };

      stream.getVideoTracks()[0].addEventListener('ended', stopCapture);

      intervalRef.current = setInterval(runAnalysis, intervalMs);
      
      // Run the first analysis shortly after the stream starts
      setTimeout(() => {
        runAnalysis();
      }, 1000);

      setActive(true);
      onStatusChange?.(true);
    } catch (err) {
      // User cancelled the picker or permission denied — not an error worth surfacing
      console.warn('Screen capture cancelled or denied:', err);
    }
  }

  useEffect(() => {
    return () => { stopCapture(); };
    // stopCapture closes over mutable refs; intentionally omitted from deps to avoid re-registering
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { active, startCapture, stopCapture };
}
