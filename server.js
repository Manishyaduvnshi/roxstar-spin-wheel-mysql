require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

// Core modules
const GameEngine = require('./services/gameEngine');
const gameRoutes = require('./routes/gameRoutes');
const errorHandler = require('./middleware/errorHandler');
const injectEngine = require('./middleware/injectEngine');
const logger = require('./utils/logger');

// Setup
const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Game Engine (Singleton)
const gameEngine = new GameEngine(io);
app.use(injectEngine(gameEngine));

// Routes
app.use('/api', gameRoutes);

// Error Handling
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});
