'use client';

import { type Persona } from '@/types/persona';
import { PersonaCard } from './persona-card';
import { Button } from '@/components/ui/button';

interface PersonaListProps {
  personas: Persona[];
  selectedId: string | null;
  onSelect: (persona: Persona) => void;
  onCreateClick: () => void;
  loading: boolean;
}

export function PersonaList({
  personas,
  selectedId,
  onSelect,
  onCreateClick,
  loading,
}: PersonaListProps) {
  return (
    <aside className="w-72 shrink-0 h-full flex flex-col bg-[#f4f2ee] border-r border-gray-200">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Personas</h2>
        <button
          id="create-persona-btn"
          onClick={onCreateClick}
          className="size-7 flex items-center justify-center rounded-lg bg-violet-600/30 hover:bg-violet-600/60 text-violet-400 hover:text-violet-200 border border-violet-500/30 hover:border-violet-500/60 transition-all duration-200"
          aria-label="Create new persona"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="size-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="size-5 rounded-full border-2 border-violet-500 border-r-transparent animate-spin" />
          </div>
        ) : personas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center gap-4">
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="size-8 mb-4 text-gray-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-gray-700 font-medium">No personas yet.</p>
              <p className="text-xs text-gray-500 mt-1">Create one to get started</p>
            </div>
            <Button id="create-first-persona-btn" size="sm" onClick={onCreateClick} className="w-full bg-[#4a4a4a] hover:bg-[#3a3a3a] text-white">
              Create your first persona
            </Button>
          </div>
        ) : (
          personas.map((persona) => (
            <PersonaCard
              key={persona.id}
              persona={persona}
              selected={persona.id === selectedId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </aside>
  );
}
