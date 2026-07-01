'use client';

import { useState } from 'react';
import type { Replica } from '@/types/replica';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface ReplicaSearchProps {
  onSelect: (replica: Replica | null) => void;
  selectedReplica: Replica | null;
}

export function ReplicaSearch({ onSelect, selectedReplica }: ReplicaSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<(Replica & { similarity: number })[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/replicas/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { replicas } = await res.json();
      setResults(replicas);
      setSearched(true);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {selectedReplica && (
        <p className="text-xs text-blue-600 font-medium">
          Selected: {selectedReplica.name}
        </p>
      )}

      <div className="flex gap-2">
        <input
          id="replica-search-input"
          type="text"
          placeholder="Describe the appearance you're looking for..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search()}
          className="flex-1 rounded-lg bg-white border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        />
        <Button
          id="replica-search-btn"
          onClick={search}
          loading={loading}
          disabled={!query.trim()}
          size="sm"
        >
          Search
        </Button>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs text-gray-500 py-2">
          <Spinner className="size-3" />
          Searching vector database...
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}

      {searched && !loading && results.length === 0 && (
        <p className="text-xs text-gray-500 py-2">No replicas found. Try a different description.</p>
      )}

      {results.length > 0 && !loading && (
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {results.map((replica) => {
            const matchPct = Math.round(replica.similarity * 100);
            const isSelected = selectedReplica?.tavus_replica_id === replica.tavus_replica_id;
            return (
              <button
                key={replica.tavus_replica_id}
                onClick={() => onSelect(isSelected ? null : replica)}
                className={`w-full text-left flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200
                  ${
                    isSelected
                      ? 'bg-blue-50 border-blue-500/60'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }
                `}
              >
                {replica.thumbnail_url ? (
                  replica.thumbnail_url.endsWith('.mp4') ? (
                    <video
                      src={replica.thumbnail_url}
                      className="size-10 rounded-lg object-cover shrink-0 bg-white/10"
                      autoPlay
                      loop
                      muted
                      playsInline
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={replica.thumbnail_url}
                      alt={replica.name}
                      className="size-10 rounded-lg object-cover shrink-0 bg-gray-100"
                    />
                  )
                ) : (
                  <div className="size-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 text-gray-500 text-xs font-bold">
                    {replica.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{replica.name}</p>
                </div>
                <span className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full
                  ${
                    matchPct >= 80
                      ? 'bg-green-100 text-green-700'
                      : matchPct >= 60
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-500'
                  }
                `}>
                  {matchPct}%
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
