import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import FilterPanel from '../components/FilterPanel.jsx';
import SourceCard from '../components/SourceCard.jsx';
import TypingIndicator from '../components/TypingIndicator.jsx';
import {
  listChats,
  getChat,
  createChat,
  deleteChat,
  streamMessage,
} from '../services/chatService.js';
import { addFavorite } from '../services/mediaService.js';

export default function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [filters, setFilters] = useState({});
  const [spoilerFreeMode, setSpoilerFreeMode] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const hasLaunchedInitial = useRef(false);

  const refreshChats = useCallback(async () => {
    const data = await listChats();
    setChats(data);
  }, []);

  useEffect(() => {
    refreshChats();
  }, [refreshChats]);

  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      return;
    }
    getChat(chatId).then((chat) => {
      setMessages(chat.messages || []);
      setFilters(chat.filters || {});
      setSpoilerFreeMode(!!chat.spoilerFreeMode);
    });
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  useEffect(() => {
    const initialQuery = location.state?.initialQuery;
    if (initialQuery && chatId && !hasLaunchedInitial.current) {
      hasLaunchedInitial.current = true;
      handleSend(initialQuery);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, location.state]);

  const handleNewChat = async () => {
    const chat = await createChat({ filters, spoilerFreeMode });
    await refreshChats();
    navigate(`/chat/${chat._id}`);
  };

  const handleSelectChat = (id) => navigate(`/chat/${id}`);

  const handleDeleteChat = async (id) => {
    await deleteChat(id);
    await refreshChats();
    if (id === chatId) navigate('/chat');
  };

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;

    let activeChatId = chatId;
    if (!activeChatId) {
      const chat = await createChat({ filters, spoilerFreeMode });
      activeChatId = chat._id;
      await refreshChats();
      navigate(`/chat/${activeChatId}`, { replace: true });
    }

    setMessages((prev) => [...prev, { role: 'user', content: text, sources: [] }]);
    setInput('');
    setStreamingText('');
    setIsThinking(true);
    setIsStreaming(true);
    setError('');

    await streamMessage(
      activeChatId,
      { content: text, filters },
      (token) => {
        setIsThinking(false);
        setStreamingText((prev) => prev + token);
      },
      ({ sources }) => {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: streamingTextRef.current, sources: sources || [] },
        ]);
        setStreamingText('');
        setIsStreaming(false);
        setIsThinking(false);
        refreshChats();
      },
      (message) => {
        setError(message || 'Something went wrong while generating a response.');
        setIsStreaming(false);
        setIsThinking(false);
      }
    );
  };

  // Keep a ref mirror of streamingText so the onDone closure sees the latest value
  const streamingTextRef = useRef('');
  useEffect(() => {
    streamingTextRef.current = streamingText;
  }, [streamingText]);

  const handleSaveFavorite = async (source) => {
    try {
      await addFavorite({
        mediaId: source.mediaId,
        title: source.title,
        type: source.type,
        year: source.year,
      });
    } catch (err) {
      // likely already a favorite; ignore silently in UI
    }
  };

  return (
    <div className="flex h-screen flex-col bg-grid-fade">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          chats={chats}
          activeChatId={chatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
        />

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="relative flex items-center justify-end border-b border-white/5 px-6 py-3">
            <button
              onClick={() => setShowFilters((s) => !s)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-300 hover:border-accent-500/50"
            >
              Filters {Object.keys(filters).length > 0 && `(${Object.keys(filters).length})`}
            </button>
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-6 top-12"
                >
                  <FilterPanel
                    filters={filters}
                    setFilters={setFilters}
                    spoilerFreeMode={spoilerFreeMode}
                    setSpoilerFreeMode={setSpoilerFreeMode}
                    onClose={() => setShowFilters(false)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.length === 0 && !isStreaming && (
                <div className="mt-20 text-center text-slate-500">
                  Ask about a mood, a genre, or a title you loved — I'll find what fits.
                </div>
              )}

              {messages.map((msg, idx) => (
                <MessageBubble key={idx} message={msg} onSaveFavorite={handleSaveFavorite} />
              ))}

              {isStreaming && (
                <MessageBubble
                  message={{ role: 'assistant', content: streamingText, sources: [] }}
                  onSaveFavorite={handleSaveFavorite}
                  isLive
                  isThinking={isThinking}
                />
              )}

              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          <div className="border-t border-white/5 px-6 py-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="mx-auto flex max-w-3xl items-center gap-2 rounded-2xl glass-panel p-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask for a recommendation..."
                className="flex-1 bg-transparent px-3 py-2.5 outline-none placeholder:text-slate-500"
                disabled={isStreaming}
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                className="rounded-xl bg-accent-600 px-5 py-2.5 font-semibold hover:bg-accent-500 disabled:opacity-50 transition-colors"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, onSaveFavorite, isLive, isThinking }) {
  const isUser = message.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[85%] ${isUser ? '' : 'w-full'}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm ${
            isUser ? 'bg-accent-600 text-white' : 'glass-panel text-slate-200'
          }`}
        >
          {isThinking && !message.content ? (
            <TypingIndicator />
          ) : isUser ? (
            message.content
          ) : (
            <div className="markdown-body">
              <ReactMarkdown>{message.content}</ReactMarkdown>
              {isLive && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink bg-accent-400 align-middle" />}
            </div>
          )}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {message.sources.map((src) => (
              <SourceCard key={src.mediaId} source={src} onSaveFavorite={onSaveFavorite} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
