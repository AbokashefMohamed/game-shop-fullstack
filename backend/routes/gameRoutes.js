const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const {
  getGames,
  getGameById,
  updateGame,
  addGame,
  toggleGameStatus,
  deleteGame 
} = require('../controllers/gameController');


router.get('/', getGames); // Get all active games
router.get('/:id', getGameById); // Get one game by id

// Admin routes, protected with protect and admin
router.post('/', protect, admin, addGame); // Add or update a game
router.put('/:id', protect, admin, updateGame); // Update the game data
router.put('/:id/status', protect, admin, toggleGameStatus); // Switch the game status
router.delete('/:id', protect, admin, deleteGame); // Delete a game

module.exports = router;
