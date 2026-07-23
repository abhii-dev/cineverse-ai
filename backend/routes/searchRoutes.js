const express = require('express');
const { semanticSearch } = require('../controllers/searchController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, semanticSearch);

module.exports = router;
