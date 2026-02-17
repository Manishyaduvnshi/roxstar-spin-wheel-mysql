-- Roxstar Spin Wheel — Database Schema
-- Run: mysql -u root roxstar < database/schema.sql

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE,
    wallet_balance DECIMAL(10,2) DEFAULT 1000.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS game_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    winner_pct DECIMAL(5,2) DEFAULT 80.00,
    admin_pct DECIMAL(5,2) DEFAULT 15.00,
    app_pct DECIMAL(5,2) DEFAULT 5.00
);

CREATE TABLE IF NOT EXISTS spin_wheels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    status VARCHAR(20) DEFAULT 'waiting',
    created_by INT,
    winner_id INT,
    pool_winner DECIMAL(10,2) DEFAULT 0.00,
    pool_admin DECIMAL(10,2) DEFAULT 0.00,
    pool_app DECIMAL(10,2) DEFAULT 0.00,
    start_time DATETIME,
    end_time DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS participants (
    wheel_id INT,
    user_id INT,
    status VARCHAR(20) DEFAULT 'alive',
    entry_fee DECIMAL(10,2),
    PRIMARY KEY (wheel_id, user_id),
    FOREIGN KEY (wheel_id) REFERENCES spin_wheels(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    amount DECIMAL(10,2),
    type VARCHAR(50),
    wheel_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
