const Chat = require('../models/Chat');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { generateAnswer, streamAnswer } = require('../services/ragService');

function toHistoryMessages(chat, limit = 6) {
  return chat.messages.slice(-limit).map((m) => ({ role: m.role, content: m.content }));
}

// @desc    List all chats for logged in user
// @route   GET /api/chats
const listChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ user: req.user._id })
    .select('title createdAt updatedAt filters spoilerFreeMode')
    .sort({ updatedAt: -1 });
  res.json({ success: true, chats });
});

// @desc    Get a single chat with full message history
// @route   GET /api/chats/:id
const getChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) throw new ApiError(404, 'Chat not found');
  res.json({ success: true, chat });
});

// @desc    Create a new chat conversation
// @route   POST /api/chats
const createChat = asyncHandler(async (req, res) => {
  const { title, filters, spoilerFreeMode } = req.body;
  const chat = await Chat.create({
    user: req.user._id,
    title: title || 'New conversation',
    filters: filters || {},
    spoilerFreeMode: !!spoilerFreeMode,
  });
  res.status(201).json({ success: true, chat });
});

// @desc    Delete a chat
// @route   DELETE /api/chats/:id
const deleteChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!chat) throw new ApiError(404, 'Chat not found');
  res.json({ success: true, message: 'Chat deleted' });
});

// @desc    Send a message in a chat (non-streaming) -> runs full RAG pipeline
// @route   POST /api/chats/:id/messages
const sendMessage = asyncHandler(async (req, res) => {
  const { content, filters } = req.body;
  if (!content || !content.trim()) {
    throw new ApiError(400, 'Message content is required');
  }

  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) throw new ApiError(404, 'Chat not found');

  const effectiveFilters = filters || chat.filters;
  const history = toHistoryMessages(chat);

  chat.messages.push({ role: 'user', content });

  const { answer, recommendations } = await generateAnswer({
    query: content,
    filters: effectiveFilters,
    spoilerFreeMode: chat.spoilerFreeMode,
    history,
  });

  chat.messages.push({ role: 'assistant', content: answer, recommendations });

  if (chat.messages.length === 2) {
    chat.title = content.slice(0, 60);
  }
  if (filters) chat.filters = { ...chat.filters, ...filters };

  await chat.save();

  res.json({ success: true, answer, recommendations, chat });
});

// @desc    Send a message with streamed SSE response
// @route   POST /api/chats/:id/messages/stream
const sendMessageStream = asyncHandler(async (req, res) => {
  const { content, filters } = req.body;
  if (!content || !content.trim()) {
    throw new ApiError(400, 'Message content is required');
  }

  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
  if (!chat) throw new ApiError(404, 'Chat not found');

  const effectiveFilters = filters || chat.filters;
  const history = toHistoryMessages(chat);

  chat.messages.push({ role: 'user', content });

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });

  const send = (event, data) => {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    const { answer, recommendations } = await streamAnswer(
      {
        query: content,
        filters: effectiveFilters,
        spoilerFreeMode: chat.spoilerFreeMode,
        history,
      },
      (token) => send('token', { token })
    );

    chat.messages.push({ role: 'assistant', content: answer, recommendations });
    if (chat.messages.length === 2) chat.title = content.slice(0, 60);
    if (filters) chat.filters = { ...chat.filters, ...filters };
    await chat.save();

    send('done', { recommendations, chatId: chat._id });
    res.end();
  } catch (err) {
    send('error', { message: err.message });
    res.end();
  }
});

module.exports = {
  listChats,
  getChat,
  createChat,
  deleteChat,
  sendMessage,
  sendMessageStream,
};
