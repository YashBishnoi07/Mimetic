'use client';

import { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import type DailyIframe from '@daily-co/daily-js';

type CallObject = ReturnType<typeof DailyIframe.createCallObject>;

export type ConversationViewHandle = {
  callObject: CallObject | null;
  isSpeaking: boolean;
};

interface ConversationViewProps {
  conversationUrl: string;
  onLeft?: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onCallObjectCreated?: (call: any) => void;
}

export const ConversationView = forwardRef<ConversationViewHandle, ConversationViewProps>(
  function ConversationView({ conversationUrl, onLeft, onCallObjectCreated }, ref) {
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const callRef = useRef<CallObject | null>(null);
    const [joined, setJoined] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [playBlocked, setPlayBlocked] = useState(false);

    useImperativeHandle(ref, () => ({
      get callObject() { return callRef.current; },
      get isSpeaking() { return isSpeaking; },
    }));

    useEffect(() => {
      let call: CallObject;
      let isDestroyed = false;

      async function join() {
        const DailyModule = await import('@daily-co/daily-js');
        if (isDestroyed) return;
        const Daily = DailyModule.default;

        const existing = Daily.getCallInstance();
        if (existing) {
          await existing.destroy();
        }

        call = Daily.createCallObject({ audioSource: true, videoSource: true });
        if (isDestroyed) {
          call.destroy();
          return;
        }
        
        callRef.current = call;
        onCallObjectCreated?.(call);

        call.on('participant-updated', updateTracks);
        call.on('app-message', handleAppMessage);
        call.on('left-meeting', () => onLeft?.());

        await call.join({ url: conversationUrl });
        if (!isDestroyed) setJoined(true);
      }

      function updateTracks() {
        if (!call) return;
        const participants = call.participants();

        // Bind remote (replica) video & audio tracks
        const remote = Object.values(participants).find((p) => !p.local);
        if (remoteVideoRef.current) {
          const videoTrack = remote?.tracks.video.persistentTrack;
          const audioTrack = remote?.tracks.audio.persistentTrack;
          const currentStream = remoteVideoRef.current.srcObject as MediaStream | null;
          
          if (currentStream?.getVideoTracks()[0] !== videoTrack || currentStream?.getAudioTracks()[0] !== audioTrack) {
            const tracks = [];
            if (videoTrack) tracks.push(videoTrack);
            if (audioTrack) tracks.push(audioTrack);
            remoteVideoRef.current.srcObject = tracks.length > 0 ? new MediaStream(tracks) : null;
            if (tracks.length > 0) {
              // The user gesture might have expired while waiting for Tavus to start.
              // Try to play, and if blocked by the browser, show an overlay.
              remoteVideoRef.current.play().catch((e) => {
                console.warn('Autoplay blocked by browser:', e);
                setPlayBlocked(true);
              });
            } else {
              setPlayBlocked(false);
            }
          }
        }

        // Bind local camera track
        const local = participants.local;
        if (localVideoRef.current) {
          const localVideoTrack = local?.tracks.video.persistentTrack;
          const currentLocalStream = localVideoRef.current.srcObject as MediaStream | null;
          
          if (currentLocalStream?.getVideoTracks()[0] !== localVideoTrack) {
            localVideoRef.current.srcObject = localVideoTrack ? new MediaStream([localVideoTrack]) : null;
          }
        }
      }

      function handleAppMessage(event: { data: Record<string, unknown> }) {
        const { event_type, properties } = event.data as {
          event_type?: string;
          properties?: { role?: string };
        };
        if (
          event_type === 'conversation.started_speaking' &&
          (properties?.role === 'pal' || properties?.role === 'replica')
        ) {
          setIsSpeaking(true);
        } else if (
          event_type === 'conversation.stopped_speaking' &&
          (properties?.role === 'pal' || properties?.role === 'replica')
        ) {
          setIsSpeaking(false);
        }
      }

      join();

      return () => {
        isDestroyed = true;
        callRef.current?.leave();
        callRef.current?.destroy();
        callRef.current = null;
        setJoined(false);
        setIsSpeaking(false);
      };
    }, [conversationUrl, onLeft]);

    return (
      <div className="relative flex-1 h-full bg-black overflow-hidden">
        {/* Remote replica video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          muted={false}
          className="w-full h-full object-cover"
          id="remote-video"
        />

        {/* Status pill */}
        {joined && (
          <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5">
            <span className="size-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-white/80 font-medium">Tavus Avatar Active</span>
          </div>
        )}

        {/* Loading overlay */}
        {!joined && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            <div className="flex flex-col items-center gap-4">
              <span className="size-10 rounded-full border-2 border-violet-500 border-r-transparent animate-spin" />
              <p className="text-sm text-slate-400">Joining conversation...</p>
            </div>
          </div>
        )}

        {/* Autoplay Blocked Overlay */}
        {playBlocked && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <button
              onClick={() => {
                remoteVideoRef.current?.play().catch(console.error);
                setPlayBlocked(false);
              }}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-medium rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              ▶ Click to Enable Audio & Video
            </button>
          </div>
        )}

        {/* Self-view PiP thumbnail */}
        <div className="absolute bottom-5 right-5 size-20 rounded-full overflow-hidden border-2 border-white/20 shadow-lg shadow-black/50 bg-slate-900 z-40">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
            id="local-video"
          />
        </div>
      </div>
    );
  }
);
