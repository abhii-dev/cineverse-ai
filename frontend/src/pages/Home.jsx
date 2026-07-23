import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { createChat } from '../services/chatService.js';

const PROMPTS = [
  { label: 'Dark psychological anime', query: 'Recommend dark psychological anime' },
  { label: 'Movies like Interstellar', query: 'Movies similar to Interstellar' },
  { label: 'Emotional romance movies', query: 'I want emotional romance movies' },
  { label: 'Thrillers with female leads', query: 'Best thriller series with female leads' },
  { label: 'Anime with genius villains', query: 'Anime with genius villains' },
  { label: 'Sci-fi after 2018', query: 'Sci-fi movies and series after 2018' },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [launching, setLaunching] = useState(false);

  const launchChat = async (text) => {
    if (!text.trim() || launching) return;
    setLaunching(true);
    try {
      const chat = await createChat({ title: text.slice(0, 60) });
      navigate(`/chat/${chat._id}`, { state: { initialQuery: text } });
    } finally {
      setLaunching(false);
    }
  };

  return (
    <div className="min-h-screen bg-grid-fade">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 pt-16 pb-16">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl font-bold"
        >
          Hey {user?.name?.split(' ')[0] || 'there'}, what are you in the mood for?
        </motion.h1>
        <p className="mt-2 text-slate-400">
          Ask in plain language — CineVerse AI searches across movies, series, and anime together.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            launchChat(query);
          }}
          className="mt-8 flex items-center gap-2 rounded-2xl glass-panel p-2"
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Series like Dark but with more romance"
            className="flex-1 bg-transparent px-3 py-2.5 outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={launching}
            className="rounded-xl bg-accent-600 px-5 py-2.5 font-semibold hover:bg-accent-500 disabled:opacity-60 transition-colors"
          >
            {launching ? '...' : 'Ask'}
          </button>
        </form>

        <div className="mt-10">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
            Try one of these
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {PROMPTS.map((p, i) => (
              <motion.button
                key={p.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => launchChat(p.query)}
                className="glass-panel rounded-xl p-4 text-left text-sm text-slate-300 hover:border-accent-500/40 border border-transparent transition-colors"
              >
                {p.label}
              </motion.button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
