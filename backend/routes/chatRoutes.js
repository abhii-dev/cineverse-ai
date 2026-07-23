const express = require('express');
const {
  listChats,
  getChat,
  createChat,
  deleteChat,
  sendMessage,
  sendMessageStream,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(listChats).post(createChat);
router.route('/:id').get(getChat).delete(deleteChat);
router.post('/:id/messages', sendMessage);
router.post('/:id/messages/stream', sendMessageStream);

module.exports = router;
