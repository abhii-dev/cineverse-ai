import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import { listHistory, upsertHistory, deleteHistory } from '../services/mediaService.js';

const STATUS_LABELS = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Plan to watch',
  dropped: 'Dropped',
};

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listHistory()
      .then(setHistory)
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (entry, status) => {
    const updated = await upsertHistory({
      mediaId: entry.mediaId,
      title: entry.title,
      type: entry.type,
      year: entry.year,
      status,
      rating: entry.rating,
    });
    setHistory((prev) => prev.map((h) => (h._id === entry._id ? updated : h)));
  };

  const handleDelete = async (id) => {
    await deleteHistory(id);
    setHistory((prev) => prev.filter((h) => h._id !== id));
  };

  return (
    <div className="min-h-screen bg-grid-fade">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-12 pb-16">
        <h1 className="font-display text-2xl font-bold">Watch History</h1>
        <p className="mt-1 text-slate-400">Track what you've watched, are watching, or plan to.</p>

        {loading ? (
          <div className="mt-12 text-center text-slate-500">Loading...</div>
        ) : history.length === 0 ? (
          <div className="mt-16 text-center text-slate-500">Your watch history is empty.</div>
        ) : (
          <div className="mt-8 space-y-3">
            {history.map((entry, i) => (
              <motion.div
                key={entry._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="glass-panel flex items-center justify-between rounded-xl p-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-100">{entry.title}</h3>
                  <p className="text-xs text-slate-500">
                    {entry.type} · {entry.year}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={entry.status}
                    onChange={(e) => handleStatusChange(entry, e.target.value)}
                    className="rounded-lg bg-base-800 border border-white/10 px-2 py-1.5 text-sm text-slate-200"
                  >
                    {Object.entries(STATUS_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleDelete(entry._id)}
                    className="text-slate-500 hover:text-red-400"
                    aria-label="Remove entry"
                  >
                    ✕
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
