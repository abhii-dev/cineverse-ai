import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import { listFavorites, removeFavorite } from '../services/mediaService.js';

const typeColors = {
  movie: 'bg-glow-teal/20 text-glow-teal',
  series: 'bg-accent-500/20 text-accent-300',
  anime: 'bg-glow-pink/20 text-glow-pink',
};

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listFavorites()
      .then(setFavorites)
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (id) => {
    await removeFavorite(id);
    setFavorites((prev) => prev.filter((f) => f._id !== id));
  };

  return (
    <div className="min-h-screen bg-grid-fade">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-12 pb-16">
        <h1 className="font-display text-2xl font-bold">Your Favorites</h1>
        <p className="mt-1 text-slate-400">Titles you've saved from recommendations.</p>

        {loading ? (
          <div className="mt-12 text-center text-slate-500">Loading...</div>
        ) : favorites.length === 0 ? (
          <div className="mt-16 text-center text-slate-500">
            No favorites yet — save titles from the chat to see them here.
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {favorites.map((fav) => (
                <motion.div
                  key={fav._id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-panel rounded-xl p-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-100">{fav.title}</h3>
                      <p className="text-xs text-slate-500">{fav.year}</p>
                    </div>
                    <button
                      onClick={() => handleRemove(fav._id)}
                      className="text-slate-500 hover:text-red-400"
                      aria-label="Remove favorite"
                    >
                      ✕
                    </button>
                  </div>
                  <span
                    className={`mt-3 inline-block rounded px-2 py-0.5 text-[10px] uppercase tracking-wide ${
                      typeColors[fav.type] || 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {fav.type}
                  </span>
                  {fav.note && <p className="mt-2 text-sm text-slate-400">{fav.note}</p>}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
