'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';

const EXAMPLE_PROMPTS = [
  'marketing strategist who helps with campaigns',
  'Python tutor for beginners',
  'creative writing coach with humor',
  'business analyst for startups',
];

interface PromptGeneratorPopoverProps {
  onGenerated: (prompt: string) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function PromptGeneratorPopover({
  onGenerated,
  onClose,
  anchorRef,
}: PromptGeneratorPopoverProps) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose, anchorRef]);

  async function generate() {
    if (!description.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { prompt } = await res.json();
      onGenerated(prompt);
      onClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      ref={popoverRef}
      className="absolute right-0 top-full mt-2 z-30 w-80 bg-white border border-gray-200 rounded-xl shadow-xl p-4 space-y-3"
    >
      <div className="flex items-center gap-1.5 text-gray-700">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 22.5l-.813-6.596a2.25 2.25 0 0 0-1.596-1.596L0 13.5l6.596-.813a2.25 2.25 0 0 0 1.596-1.596L9 4.5l.813 6.596a2.25 2.25 0 0 0 1.596 1.596L18 13.5l-6.596.813a2.25 2.25 0 0 0-1.596 1.596ZM19.25 8.25l-.27-2.162a.75.75 0 0 0-.532-.532L16.286 5.25l2.162-.27a.75.75 0 0 0 .532-.532L19.25 2.286l.27 2.162a.75.75 0 0 0 .532.532l2.162.27-.27.27a.75.75 0 0 0-.532.532l-2.162.27-.27-.27a.75.75 0 0 0-.532-.532Z" />
        </svg>
        <p className="text-sm font-semibold">AI Prompt Generator</p>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed">
        Describe what kind of assistant you want, and our AI will craft a professional system prompt for you.
      </p>

      <input
        id="prompt-description-input"
        type="text"
        placeholder="e.g., marketing expert, coding tutor..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && generate()}
        className="w-full rounded-md bg-white border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400/50"
        autoFocus
      />
      
      <button
        id="generate-prompt-btn"
        onClick={generate}
        disabled={!description.trim() || loading}
        className="w-full py-1.5 px-3 rounded-md text-sm font-medium bg-gray-500 hover:bg-gray-600 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 transition-colors"
      >
        {loading ? (
          <span className="size-3.5 rounded-full border-2 border-current border-r-transparent animate-spin" />
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 22.5l-.813-6.596a2.25 2.25 0 0 0-1.596-1.596L0 13.5l6.596-.813a2.25 2.25 0 0 0 1.596-1.596L9 4.5l.813 6.596a2.25 2.25 0 0 0 1.596 1.596L18 13.5l-6.596.813a2.25 2.25 0 0 0-1.596 1.596Z" />
          </svg>
        )}
        Generate with AI
      </button>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="pt-2">
        <p className="text-xs text-gray-500 mb-2">Examples:</p>
        <ul className="space-y-1.5">
          {EXAMPLE_PROMPTS.map((prompt) => (
            <li key={prompt}>
              <button
                onClick={() => setDescription(prompt)}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors text-left"
              >
                • &quot;{prompt}&quot;
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
