const db = require('../config/db');

/**
 * GameConfig Model — Database operations for game_config table
 */
const ConfigModel = {
    /**
     * Get the active payout configuration
     */
    getPayoutConfig: async (conn) => {
        const [configs] = await conn.query('SELECT winner_pct, admin_pct, app_pct FROM game_config LIMIT 1');
        if (configs.length === 0) {
            throw new Error('Game configuration not found');
        }
        return configs[0];
    }
};

module.exports = ConfigModel;
