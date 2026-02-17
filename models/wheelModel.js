const db = require('../config/db');

/**
 * Wheel Model — Database operations for spin_wheels table
 */
const WheelModel = {
    /**
     * Create a new spin wheel
     */
    create: async (adminId) => {
        const [result] = await db.query(
            "INSERT INTO spin_wheels (created_by, status) VALUES (?, 'waiting')",
            [adminId]
        );
        return result.insertId;
    },

    /**
     * Find wheel by ID
     */
    findById: async (conn, wheelId) => {
        const [wheels] = await conn.query(
            'SELECT * FROM spin_wheels WHERE id = ?',
            [wheelId]
        );
        return wheels[0] || null;
    },

    /**
     * Update pool amounts atomically
     */
    updatePools: async (conn, wheelId, winnerShare, adminShare, appShare) => {
        await conn.query(
            `UPDATE spin_wheels 
             SET pool_winner = pool_winner + ?, 
                 pool_admin = pool_admin + ?, 
                 pool_app = pool_app + ? 
             WHERE id = ?`,
            [winnerShare, adminShare, appShare, wheelId]
        );
    },

    /**
     * Set wheel status to active
     */
    activate: async (wheelId) => {
        await db.query(
            "UPDATE spin_wheels SET status = 'active', start_time = NOW() WHERE id = ?",
            [wheelId]
        );
    },

    /**
     * Mark wheel as completed with winner
     */
    complete: async (conn, wheelId, winnerId) => {
        await conn.query(
            "UPDATE spin_wheels SET status = 'completed', winner_id = ?, end_time = NOW() WHERE id = ?",
            [winnerId, wheelId]
        );
    },

    /**
     * Abort wheel
     */
    abort: async (wheelId) => {
        await db.query(
            "UPDATE spin_wheels SET status = 'aborted' WHERE id = ?",
            [wheelId]
        );
    }
};

module.exports = WheelModel;
