import React from 'react';

const GENRES = [
  'action',
  'romance',
  'thriller',
  'drama',
  'sci-fi',
  'psychological',
  'mystery',
  'fantasy',
  'dark fantasy',
  'crime',
  'mecha',
  'slice of life',
  'musical',
  'dark comedy',
  'adventure',
];

export default function FilterPanel({ filters, setFilters, spoilerFreeMode, setSpoilerFreeMode, onClose }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="glass-panel absolute right-0 top-12 z-30 w-80 rounded-2xl p-4 shadow-glow">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-display text-sm font-semibold text-white">Refine recommendations</h4>
        <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">
          ✕
        </button>
      </div>

      <div className="space-y-3 text-sm">
        <div>
          <label className="mb-1 block text-slate-400">Type</label>
          <select
            value={filters.type || ''}
            onChange={(e) => update('type', e.target.value)}
            className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2 text-slate-200"
          >
            <option value="">Any</option>
            <option value="movie">Movie</option>
            <option value="series">Series</option>
            <option value="anime">Anime</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-slate-400">Genre</label>
          <select
            value={filters.genre || ''}
            onChange={(e) => update('genre', e.target.value)}
            className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2 text-slate-200"
          >
            <option value="">Any</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-slate-400">Year from</label>
            <input
              type="number"
              value={filters.yearMin || ''}
              onChange={(e) => update('yearMin', e.target.value)}
              placeholder="e.g. 2015"
              className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2 text-slate-200"
            />
          </div>
          <div>
            <label className="mb-1 block text-slate-400">Year to</label>
            <input
              type="number"
              value={filters.yearMax || ''}
              onChange={(e) => update('yearMax', e.target.value)}
              placeholder="e.g. 2024"
              className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2 text-slate-200"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-slate-400">Min rating: {filters.ratingMin || 0}</label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={filters.ratingMin || 0}
            onChange={(e) => update('ratingMin', e.target.value)}
            className="w-full accent-accent-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-slate-400">
            Max runtime: {filters.runtimeMax ? `${filters.runtimeMax} min` : 'Any'}
          </label>
          <input
            type="range"
            min="0"
            max="240"
            step="10"
            value={filters.runtimeMax || 0}
            onChange={(e) => update('runtimeMax', e.target.value)}
            className="w-full accent-accent-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-slate-400">Language</label>
          <input
            type="text"
            value={filters.language || ''}
            onChange={(e) => update('language', e.target.value)}
            placeholder="e.g. Japanese"
            className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2 text-slate-200"
          />
        </div>

        <label className="flex items-center gap-2 pt-1 text-slate-300">
          <input
            type="checkbox"
            checked={spoilerFreeMode}
            onChange={(e) => setSpoilerFreeMode(e.target.checked)}
            className="accent-accent-500"
          />
          Spoiler-free mode
        </label>

        <button
          onClick={() => setFilters({})}
          className="w-full rounded-lg border border-white/10 py-2 text-slate-400 hover:text-white hover:border-white/20"
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}
