import React from 'react';
import { motion } from 'framer-motion';

export default function Sidebar({ chats, activeChatId, onSelectChat, onNewChat, onDeleteChat }) {
  return (
    <aside className="hidden md:flex w-72 flex-col border-r border-white/5 bg-base-900/60 p-4">
      <button
        onClick={onNewChat}
        className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-accent-600 py-2.5 text-sm font-semibold hover:bg-accent-500 transition-colors"
      >
        + New Conversation
      </button>

      <div className="flex-1 space-y-1 overflow-y-auto pr-1">
        {chats.length === 0 && (
          <p className="mt-8 text-center text-sm text-slate-500">No conversations yet.</p>
        )}
        {chats.map((chat) => (
          <motion.div
            key={chat._id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`group flex items-center justify-between rounded-lg px-3 py-2.5 cursor-pointer text-sm transition-colors ${
              activeChatId === chat._id
                ? 'bg-accent-600/20 text-accent-300'
                : 'text-slate-300 hover:bg-white/5'
            }`}
            onClick={() => onSelectChat(chat._id)}
          >
            <span className="truncate">{chat.title || 'New conversation'}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteChat(chat._id);
              }}
              className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity ml-2 shrink-0"
              aria-label="Delete conversation"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </div>
    </aside>
  );
}
