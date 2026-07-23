const express = require('express');
const { listFavorites, addFavorite, removeFavorite } = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(listFavorites).post(addFavorite);
router.delete('/:id', removeFavorite);

module.exports = router;
