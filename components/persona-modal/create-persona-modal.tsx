'use client';

import { useState, useRef } from 'react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ReplicaSearch } from './replica-search';
import { PromptGeneratorPopover } from './prompt-generator-popover';
import type { Persona } from '@/types/persona';
import type { Replica } from '@/types/replica';

interface CreatePersonaModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (persona: Persona) => void;
}

export function CreatePersonaModal({ open, onClose, onCreated }: CreatePersonaModalProps) {
  const [name, setName] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [selectedReplica, setSelectedReplica] = useState<Replica | null>(null);
  const [replicaOpen, setReplicaOpen] = useState(false);
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generateBtnRef = useRef<HTMLButtonElement>(null);

  const canSubmit = name.trim().length > 0 && systemPrompt.trim().length > 0;

  function handleClose() {
    setName('');
    setSystemPrompt('');
    setSelectedReplica(null);
    setReplicaOpen(false);
    setGeneratorOpen(false);
    setError(null);
    onClose();
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/personas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          systemPrompt: systemPrompt.trim(),
          replicaId: selectedReplica?.tavus_replica_id,
          replicaName: selectedReplica?.name,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const persona: Persona = await res.json();
      onCreated(persona);
      handleClose();
    } catch (err) {
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={handleClose} title={
      <div className="flex items-center gap-2">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        Create New Persona
      </div>
    } width="max-w-lg">
      <div className="flex flex-col gap-5 p-6 pt-2">
        <p className="text-sm text-gray-500 leading-relaxed -mt-2 mb-2">
          Create a new AI persona with a custom name and system prompt. Use the prompt generator for inspiration.
        </p>
        <Input
          id="persona-name-input"
          label="Persona Name"
          placeholder="e.g., AWS Guide, Python Tutor"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Replica section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-800">
              Avatar Replica <span className="font-normal text-gray-500">(Optional)</span>
            </span>
            <button
              id="toggle-replica-btn"
              onClick={() => setReplicaOpen((v) => !v)}
              className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 transition-colors font-medium bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
              {replicaOpen ? 'Hide Replica' : 'Choose Replica'}
            </button>
          </div>
          {replicaOpen && (
            <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
              <ReplicaSearch onSelect={setSelectedReplica} selectedReplica={selectedReplica} />
            </div>
          )}
        </div>

        {/* System Prompt */}
        <div className="flex flex-col gap-1.5 flex-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-800">System Prompt</span>
            <div className="relative">
              <button
                id="open-prompt-generator-btn"
                ref={generateBtnRef}
                onClick={() => setGeneratorOpen((v) => !v)}
                className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 transition-colors font-medium bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.829 1.58-1.936a4.5 4.5 0 0 0 1.31-.433m-10.38-4.083a4.125 4.125 0 0 0 1.31.433c.922.107 1.58.953 1.58 1.936V18" />
                </svg>
                Generate Prompt
              </button>
              {generatorOpen && (
                <PromptGeneratorPopover
                  onGenerated={setSystemPrompt}
                  onClose={() => setGeneratorOpen(false)}
                  anchorRef={generateBtnRef}
                />
              )}
            </div>
          </div>
          <Textarea
            id="system-prompt-textarea"
            placeholder="Define how this persona should behave, their expertise, and communication style..."
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={10}
            className="min-h-48"
          />
        </div>

        {error && (
          <p className="text-xs text-red-400 bg-red-400/10 rounded-lg px-3 py-2">{error}</p>
        )}

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button id="cancel-persona-btn" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            id="submit-persona-btn"
            variant="primary"
            onClick={handleSubmit}
            loading={submitting}
            disabled={!canSubmit}
          >
            Create Persona
          </Button>
        </div>
      </div>
    </Modal>
  );
}
