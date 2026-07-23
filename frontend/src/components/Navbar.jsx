import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive ? 'bg-accent-600/20 text-accent-400' : 'text-slate-300 hover:text-white hover:bg-white/5'
  }`;

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/5">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-display font-bold bg-gradient-to-r from-accent-400 to-glow-teal bg-clip-text text-transparent">
            CineVerse AI
          </span>
        </Link>

        {isAuthenticated && (
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/home" className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/chat" className={linkClass}>
              Chat
            </NavLink>
            <NavLink to="/favorites" className={linkClass}>
              Favorites
            </NavLink>
            <NavLink to="/history" className={linkClass}>
              History
            </NavLink>
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-600 text-xs font-semibold">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </span>
                {user?.name}
              </Link>
              <button
                onClick={logout}
                className="rounded-lg px-3 py-1.5 text-sm text-slate-400 hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-1.5 text-sm text-slate-300 hover:text-white">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-accent-600 px-4 py-1.5 text-sm font-medium hover:bg-accent-500"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
