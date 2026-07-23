import React from 'react';

const typeColors = {
  movie: 'bg-glow-teal/20 text-glow-teal',
  series: 'bg-accent-500/20 text-accent-300',
  anime: 'bg-glow-pink/20 text-glow-pink',
};

export default function SourceCard({ source, onSaveFavorite }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-xs">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-slate-200">{source.title}</span>
          {source.year && <span className="text-slate-500">{source.year}</span>}
        </div>
        <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${typeColors[source.type] || 'bg-white/10 text-slate-300'}`}>
          {source.type}
        </span>
      </div>
      {onSaveFavorite && (
        <button
          onClick={() => onSaveFavorite(source)}
          className="shrink-0 rounded-md border border-white/10 px-2 py-1 text-slate-400 hover:text-accent-300 hover:border-accent-500/50"
          title="Save to favorites"
        >
          ★
        </button>
      )}
    </div>
  );
}
