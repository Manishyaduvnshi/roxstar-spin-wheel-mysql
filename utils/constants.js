/**
 * Game Constants
 * Centralized configuration for game mechanics
 */
module.exports = {
    // Minimum players required to start a game
    MIN_PLAYERS: 3,

    // Time before auto-start (in milliseconds)
    AUTO_START_DELAY_MS: 3 * 60 * 1000, // 3 minutes

    // Elimination interval (in milliseconds)
    ELIMINATION_INTERVAL_MS: 7 * 1000, // 7 seconds

    // Game statuses
    STATUS: {
        WAITING: 'waiting',
        ACTIVE: 'active',
        COMPLETED: 'completed',
        ABORTED: 'aborted'
    },

    // Participant statuses
    PARTICIPANT_STATUS: {
        ALIVE: 'alive',
        ELIMINATED: 'eliminated'
    },

    // Transaction types
    TRANSACTION_TYPE: {
        ENTRY_FEE: 'ENTRY_FEE',
        WIN_PAYOUT: 'WIN_PAYOUT',
        ADMIN_PAYOUT: 'ADMIN_PAYOUT'
    }
};
