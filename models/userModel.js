const db = require('../config/db');

/**
 * User Model — Database operations for users table
 */
const UserModel = {
    /**
     * Get user by ID with row lock for transactional safety
     */
    findByIdForUpdate: async (conn, userId) => {
        const [users] = await conn.query(
            'SELECT id, username, wallet_balance FROM users WHERE id = ? FOR UPDATE',
            [userId]
        );
        return users[0] || null;
    },

    /**
     * Deduct amount from user wallet
     */
    deductBalance: async (conn, userId, amount) => {
        await conn.query(
            'UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?',
            [amount, userId]
        );
    },

    /**
     * Credit amount to user wallet
     */
    creditBalance: async (conn, userId, amount) => {
        await conn.query(
            'UPDATE users SET wallet_balance = wallet_balance + ? WHERE id = ?',
            [amount, userId]
        );
    },

    /**
     * Get all users (for status/debug)
     */
    findAll: async () => {
        const [users] = await db.query('SELECT id, username, wallet_balance FROM users');
        return users;
    }
};

module.exports = UserModel;
