import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';

const EXAMPLES = [
  'Recommend dark psychological anime',
  'Movies similar to Interstellar',
  'I want emotional romance movies',
  'Best thriller series with female leads',
  'Anime with genius villains',
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-grid-fade">
      <Navbar />

      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-display text-4xl sm:text-6xl font-bold tracking-tight"
        >
          Find your next{' '}
          <span className="bg-gradient-to-r from-accent-400 via-glow-pink to-glow-teal bg-clip-text text-transparent">
            obsession
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mt-5 max-w-2xl text-lg text-slate-400"
        >
          CineVerse AI uses semantic search and retrieval-augmented generation to recommend
          movies, TV series, and anime that actually match your mood — not just keywords.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 flex items-center justify-center gap-4"
        >
          <Link
            to="/register"
            className="rounded-xl bg-accent-600 px-6 py-3 font-semibold shadow-glow hover:bg-accent-500 transition-colors"
          >
            Start discovering — it's free
          </Link>
          <Link
            to="/login"
            className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-slate-300 hover:text-white hover:border-white/20"
          >
            Sign in
          </Link>
        </motion.div>

        <div className="mt-16 grid gap-3 sm:grid-cols-2">
          {EXAMPLES.map((ex, i) => (
            <motion.div
              key={ex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.05 }}
              className="glass-panel rounded-xl px-4 py-3 text-left text-sm text-slate-300"
            >
              <span className="text-accent-400">“</span>
              {ex}
              <span className="text-accent-400">”</span>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-3 text-left">
          <Feature
            title="Semantic recommendations"
            desc="Powered by Mistral embeddings and Qdrant vector search — understands mood and theme, not just titles."
          />
          <Feature
            title="Cross-domain discovery"
            desc="Loved a movie? Get anime and series recommendations that share its tone, themes, or storytelling style."
          />
          <Feature
            title="Spoiler-free mode"
            desc="Toggle spoiler-free explanations so you get the 'why' without the plot twists."
          />
        </div>
      </main>
    </div>
  );
}

function Feature({ title, desc }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <h3 className="font-display font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{desc}</p>
    </div>
  );
}
