-- Roxstar Spin Wheel — Seed Data
-- Run after schema: mysql -u root roxstar < database/seed.sql

-- Default payout configuration (80% winner, 15% admin, 5% app)
INSERT IGNORE INTO game_config (id) VALUES (1);

-- Test users
INSERT IGNORE INTO users (id, username, wallet_balance) VALUES
    (1, 'admin', 5000),
    (2, 'player1', 1000),
    (3, 'player2', 1000),
    (4, 'player3', 1000);
