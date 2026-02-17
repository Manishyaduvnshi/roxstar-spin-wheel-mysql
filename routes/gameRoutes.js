const express = require('express');
const gameController = require('../controllers/gameController');

const router = express.Router();

// Wheel Management
router.post('/wheels/create', gameController.createWheel);
router.post('/wheels/join', gameController.joinWheel);
router.post('/wheels/start', gameController.forceStart);

// Game Status
router.get('/wheels/status', gameController.getStatus);

module.exports = router;
