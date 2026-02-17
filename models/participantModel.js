const db = require('../config/db');

/**
 * Participant Model — Database operations for participants table
 */
const ParticipantModel = {
    /**
     * Add participant to a wheel
     */
    add: async (conn, wheelId, userId, entryFee) => {
        await conn.query(
            "INSERT INTO participants (wheel_id, user_id, entry_fee) VALUES (?, ?, ?)",
            [wheelId, userId, entryFee]
        );
    },

    /**
     * Get all participants for a wheel
     */
    findByWheel: async (wheelId) => {
        const [participants] = await db.query(
            "SELECT user_id FROM participants WHERE wheel_id = ?",
            [wheelId]
        );
        return participants;
    },

    /**
     * Get alive participants for a wheel
     */
    findAlive: async (wheelId) => {
        const [alive] = await db.query(
            "SELECT user_id FROM participants WHERE wheel_id = ? AND status = 'alive'",
            [wheelId]
        );
        return alive;
    },

    /**
     * Eliminate a participant
     */
    eliminate: async (wheelId, userId) => {
        await db.query(
            "UPDATE participants SET status = 'eliminated' WHERE wheel_id = ? AND user_id = ?",
            [wheelId, userId]
        );
    }
};

module.exports = ParticipantModel;
