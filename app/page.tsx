'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { Persona } from '@/types/persona';
import { PersonaList } from '@/components/sidebar/persona-list';
import { CreatePersonaModal } from '@/components/persona-modal/create-persona-modal';
import { ConversationView, type ConversationViewHandle } from '@/components/conversation/conversation-view';
import { ControlsPanel } from '@/components/conversation/controls-panel';

type ActiveConversation = {
  conversationId: string;
  conversationUrl: string;
};

export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [personasLoading, setPersonasLoading] = useState(true);
  const [selectedPersona, setSelectedPersona] = useState<Persona | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState<ActiveConversation | null>(null);
  const [startingConversation, setStartingConversation] = useState(false);
  const [endingConversation, setEndingConversation] = useState(false);
  const [conversationError, setConversationError] = useState<string | null>(null);
  const conversationViewRef = useRef<ConversationViewHandle>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [callObject, setCallObject] = useState<any>(null);

  useEffect(() => {
    async function loadPersonas() {
      try {
        const res = await fetch('/api/personas');
        if (!res.ok) throw new Error('Failed to load personas');
        const data: Persona[] = await res.json();
        setPersonas(data);
      } catch {
        // Non-fatal: show empty state
      } finally {
        setPersonasLoading(false);
      }
    }
    loadPersonas();
  }, []);

  async function handleSelectPersona(persona: Persona) {
    if (activeConversation) return; // don't switch mid-call
    setSelectedPersona(persona);
    setConversationError(null);
    await startConversation(persona);
  }

  async function startConversation(persona: Persona) {
    setStartingConversation(true);
    setConversationError(null);
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personaId: persona.id }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setActiveConversation({
        conversationId: data.conversationId,
        conversationUrl: data.conversationUrl,
      });
    } catch (err) {
      setConversationError(String(err));
    } finally {
      setStartingConversation(false);
    }
  }

  const handleEndConversation = useCallback(async () => {
    if (!activeConversation) return;
    setEndingConversation(true);
    try {
      await fetch(`/api/conversations/${activeConversation.conversationId}/end`, {
        method: 'POST',
      });
    } catch {
      // Best-effort: clear local state regardless
    } finally {
      setActiveConversation(null);
      setEndingConversation(false);
      setCallObject(null);
    }
  }, [activeConversation]);

  function handlePersonaCreated(persona: Persona) {
    setPersonas((prev) => [persona, ...prev]);
    setSelectedPersona(persona);
    setModalOpen(false);
  }

  const isSpeaking = conversationViewRef.current?.isSpeaking ?? false;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#fdfbf7]">
      {/* Top Navigation Bar */}
      <header className="h-16 shrink-0 bg-white border-b border-gray-200 flex items-center px-6 z-10">
        <div className="size-8 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-5 text-gray-700">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 2.38 1.19 4.47 3 5.74V17c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.87-3.13-7-7-7zm-1 19h2c0 1.1-.9 2-2 2s-2-.9-2-2z"/>
          </svg>
        </div>
        <h1 className="text-xl font-serif font-bold text-gray-900 ml-3">Mimetic</h1>
      </header>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left sidebar */}
        <PersonaList
        personas={personas}
        selectedId={selectedPersona?.id ?? null}
        onSelect={handleSelectPersona}
        onCreateClick={() => setModalOpen(true)}
        loading={personasLoading}
      />

      {/* Main content area */}
      <main className="flex-1 flex flex-col relative min-w-0">
        {activeConversation ? (
          <ConversationView
            ref={conversationViewRef}
            conversationUrl={activeConversation.conversationUrl}
            onLeft={handleEndConversation}
            onCallObjectCreated={setCallObject}
          />
        ) : (
          <div 
            className="flex-1 flex flex-col items-center pt-4 gap-6 text-center px-8 bg-cover bg-center relative"
            style={{ backgroundImage: 'url("/bg.jpg")' }}
          >
            {/* Dark overlay to make text legible over image if needed, or just let it float */}
            <div className="absolute inset-0 bg-black/20 pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-3xl font-serif text-white/90 drop-shadow-md mb-2">
                {selectedPersona
                  ? startingConversation
                    ? 'Starting conversation...'
                    : 'Ready to guide you'
                  : 'Select a persona or create one in the sidebar to get started'}
              </h2>
              
              {selectedPersona && (
                <p className="text-white/80 drop-shadow max-w-sm mx-auto">
                  {startingConversation
                    ? `Connecting you with ${selectedPersona.name}...`
                    : `Click on ${selectedPersona.name} in the sidebar to start a conversation.`}
                </p>
              )}

              {conversationError && (
                <p className="mt-4 text-sm font-medium text-red-500 bg-white/90 rounded-xl px-4 py-2 max-w-sm mx-auto shadow">
                  {conversationError}
                </p>
              )}

              {startingConversation && (
                <div className="mt-8 flex items-center justify-center">
                  <span className="size-8 rounded-full border-4 border-white/30 border-r-white animate-spin drop-shadow" />
                </div>
              )}
            </div>

            <div className="absolute bottom-8 left-8 flex items-center gap-3 text-xs font-medium text-white/60 drop-shadow z-10">
              <div className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
                Tavus CVI
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                pgvector RAG
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Right controls panel — only shown during active conversation */}
      {activeConversation && selectedPersona && (
        <ControlsPanel
          persona={selectedPersona}
          conversationId={activeConversation.conversationId}
          callObject={callObject}
          isSpeaking={isSpeaking}
          onEndConversation={handleEndConversation}
          ending={endingConversation}
        />
      )}

      <CreatePersonaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handlePersonaCreated}
      />
      </div>
    </div>
  );
}
