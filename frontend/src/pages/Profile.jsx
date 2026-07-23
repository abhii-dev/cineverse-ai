import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updateProfile } from '../services/authService.js';

export default function Profile() {
  const { user, updateUserLocal } = useAuth();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
    },
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      const updated = await updateProfile(values);
      updateUserLocal(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-grid-fade">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 pt-12 pb-16">
        <h1 className="font-display text-2xl font-bold">Your Profile</h1>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel mt-6 rounded-2xl p-6"
        >
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-600 text-2xl font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-semibold text-slate-100">{user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-400">Name</label>
              <input
                {...register('name')}
                className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2.5 text-slate-100 focus:border-accent-500 outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-400">Bio</label>
              <textarea
                {...register('bio')}
                rows={3}
                className="w-full rounded-lg bg-base-800 border border-white/10 px-3 py-2.5 text-slate-100 focus:border-accent-500 outline-none"
                placeholder="Tell us about your taste in movies, series, and anime..."
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-accent-600 px-5 py-2.5 font-semibold hover:bg-accent-500 disabled:opacity-60 transition-colors"
            >
              {saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
