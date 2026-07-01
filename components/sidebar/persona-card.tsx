'use client';

import type { Persona } from '@/types/persona';

interface PersonaCardProps {
  persona: Persona;
  selected: boolean;
  onSelect: (persona: Persona) => void;
}

export function PersonaCard({ persona, selected, onSelect }: PersonaCardProps) {
  return (
    <button
      onClick={() => onSelect(persona)}
      className={`
        w-full text-left p-4 border-b transition-all duration-200 group
        ${selected
          ? 'bg-white border-l-2 border-l-blue-500 border-b-gray-200 shadow-sm rounded-none'
          : 'bg-transparent border-l-2 border-l-transparent border-b-gray-200 hover:bg-white/50 rounded-none'
        }
      `}
    >
      <div className="flex items-start gap-2.5">
        <div className={`mt-0.5 size-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold
          ${selected ? 'bg-gray-100 text-gray-700 border border-gray-300' : 'bg-transparent text-gray-400 group-hover:text-gray-600'}
        `}>
          {persona.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-semibold truncate ${selected ? 'text-gray-900' : 'text-gray-700'}`}>
            {persona.name}
          </p>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
            {persona.system_prompt}
          </p>
          <p className="text-[10px] text-gray-400 mt-1.5 font-mono truncate">
            ID: {persona.tavus_persona_id}
          </p>
        </div>
      </div>
    </button>
  );
}
