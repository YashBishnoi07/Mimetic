'use client';

import { useState, useCallback } from 'react';
import type { Persona } from '@/types/persona';
import type DailyIframe from '@daily-co/daily-js';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useScreenCapture } from './screen-capture-manager';
import { PictureInPicture } from './picture-in-picture';

type CallObject = ReturnType<typeof DailyIframe.createCallObject>;

interface ControlsPanelProps {
  persona: Persona;
  conversationId: string;
  callObject: CallObject | null;
  isSpeaking: boolean;
  onEndConversation: () => void;
  ending: boolean;
}

export function ControlsPanel({
  persona,
  conversationId,
  callObject,
  isSpeaking,
  onEndConversation,
  ending,
}: ControlsPanelProps) {
  const [micMuted, setMicMuted] = useState(false);
  const [camMuted, setCamMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [captureActive, setCaptureActive] = useState(false);

  const { active, startCapture, stopCapture } = useScreenCapture({
    callObject,
    conversationId,
    docNamespace: persona.doc_namespace,
    personaId: persona.id,
    isSpeaking,
    onStatusChange: setCaptureActive,
  });

  const toggleMic = useCallback(() => {
    if (!callObject) return;
    const next = !micMuted;
    callObject.setLocalAudio(!next);
    setMicMuted(next);
  }, [callObject, micMuted]);

  const toggleCam = useCallback(() => {
    if (!callObject) return;
    const next = !camMuted;
    callObject.setLocalVideo(!next);
    setCamMuted(next);
  }, [callObject, camMuted]);

  function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = Number(e.target.value);
    setVolume(val);
    const remoteVideoEl = document.getElementById('remote-video') as HTMLVideoElement | null;
    if (remoteVideoEl) remoteVideoEl.volume = val / 100;
  }

  return (
    <aside className="w-72 shrink-0 h-full flex flex-col bg-white border-l border-gray-200 overflow-y-auto">
      <div className="px-4 py-4 border-b border-gray-200">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Controls</h2>
      </div>

      <div className="flex-1 p-4 space-y-5">
        {/* Persona info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-violet-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {persona.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{persona.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-green-600">Active</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
            {persona.system_prompt}
          </p>
        </div>

        <div className="h-px bg-gray-200" />

        {/* Conversation status */}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4 text-green-400 shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
          Conversation Active
          {isSpeaking && <span className="ml-auto text-blue-500 text-xs animate-pulse">● Speaking</span>}
        </div>

        {/* End conversation */}
        <Button
          id="end-conversation-btn"
          variant="danger"
          size="sm"
          onClick={onEndConversation}
          loading={ending}
          className="w-full"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
          End Conversation
        </Button>

        <div className="h-px bg-gray-200" />

        {/* Screen capture */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Screen Capture</span>
            <span className={`text-xs font-medium ${active ? 'text-green-600' : 'text-gray-400'}`}>
              {active ? 'Active' : 'Inactive'}
            </span>
          </div>
          <Button
            id="screen-capture-toggle-btn"
            variant={active ? 'danger' : 'primary'}
            size="sm"
            onClick={active ? stopCapture : startCapture}
            className="w-full"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3" />
            </svg>
            {active ? 'Stop Capture' : 'Start Capture'}
          </Button>
        </div>

        <div className="h-px bg-gray-200" />

        {/* Call controls */}
        <div className="space-y-3">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Call Controls</p>

          <div className="flex gap-2">
            <button
              id="mic-toggle-btn"
              onClick={toggleMic}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all duration-200 shadow-sm
                ${
                  micMuted
                    ? 'bg-gray-100 text-gray-600 border border-gray-300'
                    : 'bg-[#de3b30] text-white border border-[#c92f25] hover:bg-[#c92f25]'
                }
              `}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-3.5">
                {micMuted ? (
                  <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 19 5 5M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 10.55a10.94 10.94 0 0 0 2.28 6.51m-.29-8.96a3 3 0 1 1 5.47-1.98" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75v3m-3-3a3 3 0 0 0 6 0m0 0h-6" />
                  </>
                ) : (
                  <>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
                  </>
                )}
              </svg>
              {micMuted ? 'Unmute' : 'Mute'}
            </button>

            <button
              id="cam-toggle-btn"
              onClick={toggleCam}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all duration-200 shadow-sm
                ${
                  camMuted
                    ? 'bg-gray-100 text-gray-600 border border-gray-300'
                    : 'bg-[#de3b30] text-white border border-[#c92f25] hover:bg-[#c92f25]'
                }
              `}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="size-3.5">
                {camMuted ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5 20.47 5.75m0 0L20.47 14.25M20.47 5.75H16.5M3.75 7.5a.75.75 0 0 0-.75.75v7.5c0 .414.336.75.75.75h10.5a.75.75 0 0 0 .75-.75v-7.5a.75.75 0 0 0-.75-.75H3.75Z" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                )}
              </svg>
              {camMuted ? 'Show Cam' : 'Hide Cam'}
            </button>
          </div>

          <Slider
            id="volume-slider"
            label="Audio"
            displayValue={`${volume}%`}
            min={0}
            max={100}
            value={volume}
            onChange={handleVolumeChange}
          />

          {captureActive && (
            <Button
              id="stop-share-btn"
              variant="ghost"
              size="sm"
              onClick={stopCapture}
              className="w-full text-gray-500 hover:text-gray-900"
            >
              Stop Share
            </Button>
          )}
        </div>

        <div className="h-px bg-gray-200" />

        {/* Picture in Picture */}
        <PictureInPicture videoElementId="remote-video" />
      </div>
    </aside>
  );
}
