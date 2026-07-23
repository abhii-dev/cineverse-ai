const express = require('express');
const { listHistory, upsertHistory, deleteHistory } = require('../controllers/historyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(listHistory).post(upsertHistory);
router.delete('/:id', deleteHistory);

module.exports = router;
