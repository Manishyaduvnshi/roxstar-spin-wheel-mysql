const db = require('../config/db');

/**
 * Transaction Model — Database operations for financial transactions
 */
const TransactionModel = {
    /**
     * Record an entry fee transaction
     */
    recordEntryFee: async (conn, userId, amount, wheelId) => {
        await conn.query(
            "INSERT INTO transactions (user_id, amount, type, wheel_id) VALUES (?, ?, 'ENTRY_FEE', ?)",
            [userId, -Math.abs(amount), wheelId]
        );
    },

    /**
     * Record a winner payout transaction
     */
    recordWinPayout: async (conn, userId, amount, wheelId) => {
        await conn.query(
            "INSERT INTO transactions (user_id, amount, type, wheel_id) VALUES (?, ?, 'WIN_PAYOUT', ?)",
            [userId, amount, wheelId]
        );
    },

    /**
     * Record an admin payout transaction
     */
    recordAdminPayout: async (conn, userId, amount, wheelId) => {
        await conn.query(
            "INSERT INTO transactions (user_id, amount, type, wheel_id) VALUES (?, ?, 'ADMIN_PAYOUT', ?)",
            [userId, amount, wheelId]
        );
    },

    /**
     * Get all transactions for a wheel
     */
    findByWheel: async (wheelId) => {
        const [txns] = await db.query(
            "SELECT * FROM transactions WHERE wheel_id = ? ORDER BY created_at",
            [wheelId]
        );
        return txns;
    }
};

module.exports = TransactionModel;
