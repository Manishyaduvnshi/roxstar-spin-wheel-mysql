/**
 * Logger Utility
 * Centralized logging with timestamps and levels
 */
const logger = {
    info: (message, data = null) => {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [INFO] ${message}`, data ? JSON.stringify(data) : '');
    },

    error: (message, error = null) => {
        const timestamp = new Date().toISOString();
        console.error(`[${timestamp}] [ERROR] ${message}`, error || '');
    },

    game: (message, data = null) => {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [GAME] ${message}`, data ? JSON.stringify(data) : '');
    }
};

module.exports = logger;
