const db = require('../config/db');
const UserModel = require('../models/userModel');
const WheelModel = require('../models/wheelModel');
const ParticipantModel = require('../models/participantModel');
const TransactionModel = require('../models/transactionModel');
const ConfigModel = require('../models/configModel');
const logger = require('../utils/logger');
const { MIN_PLAYERS, AUTO_START_DELAY_MS, ELIMINATION_INTERVAL_MS } = require('../utils/constants');

class GameEngine {
    constructor(io) {
        this.io = io;
        this.activeGameId = null;
        this.gameTimer = null;
        this.eliminationInterval = null;
    }

    // Initialize Spin Wheel
    async createWheel(adminId) {
        if (this.activeGameId) throw new Error("A spin wheel is already active");

        this.activeGameId = await WheelModel.create(adminId);

        logger.game(`Wheel ${this.activeGameId} created. Auto-start in 3 minutes.`);
        this.gameTimer = setTimeout(() => this.startGame(), AUTO_START_DELAY_MS);

        return this.activeGameId;
    }

    // Join Spin Wheel
    async joinWheel(userId, entryFee) {
        if (!this.activeGameId) throw new Error("No active wheel to join");

        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            // 1. Check Funds & Lock User
            const user = await UserModel.findByIdForUpdate(conn, userId);
            if (!user) throw new Error("User not found");
            if (parseFloat(user.wallet_balance) < entryFee) throw new Error("Insufficient Funds");

            // 2. Get Config (Percentages)
            const { winner_pct, admin_pct, app_pct } = await ConfigModel.getPayoutConfig(conn);

            // 3. Calculate Splits
            const winnerShare = entryFee * (winner_pct / 100);
            const adminShare = entryFee * (admin_pct / 100);
            const appShare = entryFee * (app_pct / 100);

            // 4. Deduct User Balance
            await UserModel.deductBalance(conn, userId, entryFee);
            await TransactionModel.recordEntryFee(conn, userId, entryFee, this.activeGameId);

            // 5. Update Wheel Pools
            await WheelModel.updatePools(conn, this.activeGameId, winnerShare, adminShare, appShare);

            // 6. Add Participant
            await ParticipantModel.add(conn, this.activeGameId, userId, entryFee);

            await conn.commit();

            // Real-time Update
            this.io.emit('player_joined', { userId, pool: winnerShare });
            logger.game(`User ${userId} joined wheel ${this.activeGameId}`);

        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    // Start Spin Wheel
    async startGame() {
        logger.game("Attempting to start game...");
        clearTimeout(this.gameTimer);

        const participants = await ParticipantModel.findByWheel(this.activeGameId);

        // Min players check
        if (participants.length < MIN_PLAYERS) {
            return this.abortGame(`Less than ${MIN_PLAYERS} participants`);
        }

        await WheelModel.activate(this.activeGameId);
        this.io.emit('game_started', { count: participants.length });

        // Eliminate every 7 seconds
        this.eliminationInterval = setInterval(() => this.processElimination(), ELIMINATION_INTERVAL_MS);
    }

    // Process one elimination round
    async processElimination() {
        const alive = await ParticipantModel.findAlive(this.activeGameId);

        // Last remaining user wins
        if (alive.length <= 1) {
            clearInterval(this.eliminationInterval);
            if (alive.length === 1) return this.endGame(alive[0].user_id);
            return;
        }

        // Random Elimination
        const victimIndex = Math.floor(Math.random() * alive.length);
        const victimId = alive[victimIndex].user_id;

        await ParticipantModel.eliminate(this.activeGameId, victimId);

        logger.game(`Eliminated User ${victimId}`);
        this.io.emit('player_eliminated', { userId: victimId });
    }

    // Final Payout
    async endGame(winnerId) {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const wheel = await WheelModel.findById(conn, this.activeGameId);
            const { pool_winner, pool_admin, created_by } = wheel;

            // 1. Credit Winner
            await UserModel.creditBalance(conn, winnerId, pool_winner);
            await TransactionModel.recordWinPayout(conn, winnerId, pool_winner, this.activeGameId);

            // 2. Credit Admin
            await UserModel.creditBalance(conn, created_by, pool_admin);
            await TransactionModel.recordAdminPayout(conn, created_by, pool_admin, this.activeGameId);

            // 3. Close Game
            await WheelModel.complete(conn, this.activeGameId, winnerId);

            await conn.commit();

            logger.game(`Game Over. Winner: ${winnerId}`, { prize: pool_winner });
            this.io.emit('game_over', { winnerId, prize: pool_winner });
            this.activeGameId = null;

        } catch (err) {
            await conn.rollback();
            logger.error("Payout Failed", err);
        } finally {
            conn.release();
        }
    }

    // Abort Game
    async abortGame(reason) {
        logger.game("Game Aborted", { reason });
        await WheelModel.abort(this.activeGameId);
        this.io.emit('game_aborted', { reason });
        this.activeGameId = null;
    }

    // Get current game status
    getStatus() {
        return {
            activeGameId: this.activeGameId,
            isActive: this.activeGameId !== null
        };
    }
}

module.exports = GameEngine;
