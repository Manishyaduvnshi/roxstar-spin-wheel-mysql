# Roxstar Spin Wheel (MySQL)

A real-time multiplayer spin wheel game built with **Node.js**, **Express**, **Socket.IO**, and **MySQL**. Players join a wheel by paying an entry fee, and are randomly eliminated every 7 seconds until one winner remains and takes the prize pool.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Setup](#setup)
- [API Reference](#api-reference)
- [WebSocket Events](#websocket-events)
- [Database Schema](#database-schema)
- [Game Flow](#game-flow)
- [Assumptions](#assumptions)
- [Architectural Decisions](#architectural-decisions)
- [Alternative Approaches Considered](#alternative-approaches-considered)
- [Edge Case Handling](#edge-case-handling)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)

---

## Features

- **Admin creates** a spin wheel game session
- **Players join** with a configurable entry fee (wallet-based)
- **Auto-start** after 3 minutes or manual force-start by admin
- **Random elimination** every 7 seconds until one player remains
- **Automated payouts**: Winner (80%), Admin (15%), App (5%) — configurable via DB
- **Real-time updates** via WebSocket (Socket.IO)
- **Atomic transactions** with MySQL `FOR UPDATE` row locking for data integrity
- **Input validation** middleware for all API endpoints
- **Full transaction ledger** for auditability

---

## Tech Stack

| Technology | Purpose | Why Chosen |
|---|---|---|
| **Node.js + Express** | REST API server | Non-blocking I/O ideal for real-time game server |
| **MySQL** | Relational database | ACID transactions for financial data integrity |
| **Socket.IO** | Real-time WebSocket | Bi-directional events with auto-reconnection |
| **mysql2** | MySQL driver | Promise-based API, prepared statements, connection pooling |
| **dotenv** | Config management | Separation of config from code |
| **cors** | Cross-origin support | Allows frontend clients from different origins |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT                            │
│         (Browser / Mobile / Postman)                 │
└──────────┬──────────────────────┬───────────────────┘
           │ HTTP REST            │ WebSocket
           ▼                     ▼
┌──────────────────────────────────────────────────────┐
│                  server.js (Entry Point)              │
│            Express + Socket.IO Setup                  │
└──────────┬────────────────────────────┬──────────────┘
           │                            │
     ┌─────▼──────┐              ┌──────▼──────┐
     │  Middleware │              │   Routes    │
     │ ─────────  │              │ ─────────── │
     │ injectEngine│             │ gameRoutes  │
     │ errorHandler│             └──────┬──────┘
     └─────────────┘                    │
           │                     ┌──────▼──────┐
           │                     │ Validators  │
           │                     │ ─────────── │
           │                     │gameValidators│
           │                     └──────┬──────┘
           │                            │
           │                     ┌──────▼──────┐
           │                     │ Controllers │
           │                     │ ─────────── │
           │                     │gameController│
           │                     └──────┬──────┘
           │                            │
           │                     ┌──────▼──────┐
           │                     │  Services   │
           │                     │ ─────────── │
           │                     │ gameEngine  │
           │                     └──────┬──────┘
           │                            │
           │                     ┌──────▼──────┐
           ├────────────────────▶│   Models    │
           │                     │ ─────────── │
           │                     │ userModel   │
           │                     │ wheelModel  │
           │                     │participantM.│
           │                     │transactionM.│
           │                     │ configModel │
           │                     └──────┬──────┘
           │                            │
           │                     ┌──────▼──────┐
           │                     │   Config    │
           └────────────────────▶│ ─────────── │
                                 │    db.js    │
                                 └──────┬──────┘
                                        │
                                 ┌──────▼──────┐
                                 │   MySQL DB  │
                                 └─────────────┘
```

### Project Structure

```
roxstar-spin-wheel-mysql/
│
├── server.js                        # Entry point: Express + Socket.IO setup
│
├── config/
│   └── db.js                        # MySQL connection pool configuration
│
├── routes/
│   └── gameRoutes.js                # Express route definitions
│
├── middleware/
│   ├── errorHandler.js              # Global error handling middleware
│   └── injectEngine.js              # GameEngine injection middleware
│
├── controllers/
│   └── gameController.js            # HTTP request handlers (thin layer)
│
├── validators/
│   └── gameValidators.js            # Input validation middleware
│
├── services/
│   └── gameEngine.js                # Core game logic (singleton)
│
├── models/
│   ├── userModel.js                 # User/wallet DB operations
│   ├── wheelModel.js                # Spin wheel DB operations
│   ├── participantModel.js          # Participant DB operations
│   ├── transactionModel.js          # Transaction ledger DB operations
│   └── configModel.js               # Game config DB operations
│
├── utils/
│   ├── constants.js                 # Game constants and enums
│   └── logger.js                    # Centralized logging utility
│
├── database/
│   ├── schema.sql                   # Table definitions
│   └── seed.sql                     # Initial test data
│
├── .env                             # Environment variables (git-ignored)
├── .env.example                     # Template for environment setup
├── .gitignore                       # Git ignore rules
├── package.json                     # Dependencies and scripts
└── README.md                        # This file
```

### Layer Responsibilities

| Layer | Folder | Responsibility |
|---|---|---|
| **Routes** | `routes/` | Map HTTP endpoints to controller handlers |
| **Middleware** | `middleware/` | Cross-cutting concerns (errors, DI) |
| **Validators** | `validators/` | Input validation before controllers |
| **Controllers** | `controllers/` | HTTP I/O only — parse request, send response |
| **Services** | `services/` | Business logic, game rules, orchestration |
| **Models** | `models/` | Database queries, encapsulated per table |
| **Utils** | `utils/` | Constants, logging, shared helpers |
| **Config** | `config/` | Database connection and app configuration |
| **Database** | `database/` | SQL schema and seed data |

---

## Setup

### Prerequisites

- **Node.js** v16+
- **MySQL** v8+

### Installation

```bash
# Clone the repo
git clone https://github.com/<your-username>/roxstar-spin-wheel-mysql.git
cd roxstar-spin-wheel-mysql

# Install dependencies
npm install

# Create the database and load schema + seed data
mysql -u root -e "CREATE DATABASE IF NOT EXISTS roxstar;"
mysql -u root roxstar < database/schema.sql
mysql -u root roxstar < database/seed.sql
```

### Configuration

Copy `.env.example` to `.env` and update with your MySQL credentials:

```bash
cp .env.example .env
```

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=roxstar
```

### Run

```bash
npm start       # Production
npm run dev     # Development (requires nodemon globally)
```

Server starts at `http://localhost:3000`.

---

## API Reference

### POST `/api/wheels/create`

Create a new spin wheel. Only one wheel can be active at a time.

```bash
curl -X POST http://localhost:3000/api/wheels/create \
  -H "Content-Type: application/json" \
  -d '{"adminId": 1}'
```

**Response (201):**
```json
{ "status": "success", "wheelId": 1 }
```

---

### POST `/api/wheels/join`

Join the currently active wheel with an entry fee.

```bash
curl -X POST http://localhost:3000/api/wheels/join \
  -H "Content-Type: application/json" \
  -d '{"userId": 2, "entryFee": 100}'
```

**Response (200):**
```json
{ "status": "success", "message": "Joined" }
```

**Error cases:**
- No active wheel → `"No active wheel to join"`
- Insufficient funds → `"Insufficient Funds"`
- User not found → `"User not found"`

---

### POST `/api/wheels/start`

Force-start the game immediately (bypasses 3-minute auto-start timer).

```bash
curl -X POST http://localhost:3000/api/wheels/start
```

**Response (200):**
```json
{ "status": "success", "message": "Started" }
```

---

### GET `/api/wheels/status`

Get current game status.

```bash
curl http://localhost:3000/api/wheels/status
```

**Response (200):**
```json
{ "status": "success", "data": { "activeGameId": 1, "isActive": true } }
```

---

## WebSocket Events

Connect via Socket.IO client:

```javascript
const socket = io('http://localhost:3000');

socket.on('player_joined', (data) => { /* { userId, pool } */ });
socket.on('game_started', (data) => { /* { count } */ });
socket.on('player_eliminated', (data) => { /* { userId } */ });
socket.on('game_over', (data) => { /* { winnerId, prize } */ });
socket.on('game_aborted', (data) => { /* { reason } */ });
```

| Event | Payload | Description |
|---|---|---|
| `player_joined` | `{ userId, pool }` | A player joined the wheel |
| `game_started` | `{ count }` | Game has begun with `count` players |
| `player_eliminated` | `{ userId }` | A player was randomly eliminated |
| `game_over` | `{ winnerId, prize }` | Winner announced with prize amount |
| `game_aborted` | `{ reason }` | Game aborted (e.g., < 3 players) |

---

## Database Schema

| Table | Purpose |
|---|---|
| **users** | Player accounts with wallet balances |
| **game_config** | Payout split percentages (configurable) |
| **spin_wheels** | Game sessions with pool tracking |
| **participants** | Players per game with alive/eliminated status |
| **transactions** | Full ledger of all financial movements |

### Entity Relationship

```
users (1) ──── (N) participants
users (1) ──── (N) transactions
users (1) ──── (N) spin_wheels (as creator)
spin_wheels (1) ──── (N) participants
game_config (singleton) ──── referenced by gameEngine
```

---

## Game Flow

```
1. Admin creates wheel ──→ Status: 'waiting'
                          ──→ 3-minute auto-start timer begins

2. Players join ──→ Entry fee validated (> 0, sufficient funds)
                 ──→ Fee deducted from wallet (atomic, row-locked)
                 ──→ Fee split into winner/admin/app pools
                 ──→ Player added as 'alive' participant
                 ──→ Real-time 'player_joined' event emitted

3. Game starts ──→ Status: 'active'
   (auto at 3 min OR manual force-start)
   ──→ If < 3 players: ABORT + refund

4. Elimination loop (every 7 seconds)
   ──→ Random player eliminated
   ──→ Status set to 'eliminated'
   ──→ 'player_eliminated' event emitted

5. Last player standing ──→ Winner!
   ──→ Winner credited pool_winner (80%)
   ──→ Admin credited pool_admin (15%)
   ──→ App pool (5%) retained
   ──→ Status: 'completed'
   ──→ 'game_over' event emitted
```

---

## Assumptions

The following assumptions were made during implementation. Where critical information was missing, the best-practice approach was chosen:

| # | Assumption | Rationale |
|---|---|---|
| 1 | **Single active wheel at a time** | Simplifies game engine state management; the spec implies one concurrent session |
| 2 | **Entry fee is passed by the client** | In production, this should be a fixed or server-validated amount to prevent manipulation |
| 3 | **Admin authentication is simulated** | Real system needs JWT/OAuth; current check only verifies `adminId` is provided |
| 4 | **No user registration endpoint** | Users are pre-seeded; production would need full auth/registration flow |
| 5 | **Payout split is read from DB at join time** | Allows runtime configuration changes; split at join ensures consistency per entry |
| 6 | **App pool (5%) is retained in the wheel record** | No explicit recipient for app's share; tracked for accounting/reconciliation |
| 7 | **Wallet balance cannot go negative** | Validated before deduction with `FOR UPDATE` row lock |
| 8 | **Refund on abort is documented but not fully implemented** | Noted in code; full refund requires reversing all participant transactions |
| 9 | **All currency is in a generic unit** | No specific currency assumed; `DECIMAL(10,2)` handles most fiat currencies |
| 10 | **Server is single-instance** | Game engine is an in-memory singleton; horizontal scaling would need Redis/shared state |

---

## Architectural Decisions

### 1. Layered Architecture (Routes → Validators → Controllers → Services → Models)

**Decision:** Separate concerns into distinct layers with clear responsibilities.

**Why:** Each layer has a single responsibility — routes define endpoints, validators check input, controllers handle HTTP, services contain business logic, models encapsulate database queries. This makes the codebase testable, maintainable, and easy to extend.

### 2. Singleton Game Engine (In-Memory State)

**Decision:** The `GameEngine` class is instantiated once and injected via middleware.

**Why:** The game has time-sensitive state (timers, intervals) that must persist across HTTP requests. A singleton ensures all API calls and Socket.IO events reference the same game instance.

**Trade-off:** This limits the server to one process. For horizontal scaling, timers and game state would need to move to Redis or a message queue.

### 3. MySQL with Row-Level Locking (`FOR UPDATE`)

**Decision:** Financial operations use `SELECT ... FOR UPDATE` within transactions.

**Why:** Prevents race conditions where two concurrent join requests could both pass the balance check but overdraw the wallet. The row lock serializes access to a user's wallet row.

### 4. Thin Controller, Fat Service Pattern

**Decision:** Controllers only handle HTTP I/O. All business logic lives in `GameEngine`.

**Why:**
- Testability: Game logic can be unit-tested without HTTP
- Separation of concerns: Controllers don't know about MySQL or game rules
- Reusability: Same engine serves both REST and WebSocket events

### 5. Centralized Constants and Logger

**Decision:** All magic numbers (3 min, 7 sec, min players) and string enums are in `utils/constants.js`. Logging via `utils/logger.js`.

**Why:** Single source of truth for game mechanics. Easy to reconfigure without searching through business logic. Structured logging with timestamps for debugging.

### 6. Middleware-Based Validation

**Decision:** Input validation happens as Express middleware before controllers, using a chain pattern.

**Why:** Keeps controllers clean. Validators can be reused across routes. Invalid requests are rejected early without touching the database.

---

## Alternative Approaches Considered

### 1. PostgreSQL Instead of MySQL

**Considered:** PostgreSQL has richer transaction isolation and JSON support.

**Rejected:** The spec requested MySQL. PostgreSQL would be a valid alternative with identical schema.

### 2. Redis for Game State

**Considered:** Store active game state (timers, participants) in Redis.

**Pros:** Faster reads, built-in pub/sub, supports horizontal scaling.

**Rejected for now:** Adds infrastructure complexity. MySQL is sufficient for a single-server deployment.

### 3. Message Queue (RabbitMQ/Bull) for Elimination

**Considered:** Use a job queue to schedule eliminations instead of `setInterval`.

**Pros:** More resilient to server restarts; jobs persist in queue.

**Rejected:** Over-engineered for the current scope. `setInterval` is simpler and sufficient.

### 4. WebSocket-Only (No REST)

**Considered:** Handle all game actions purely through Socket.IO events.

**Rejected:** REST provides clear request-response semantics for actions with important return values (wheel ID, error messages). WebSocket is better suited for server-push events.

### 5. Optimistic Locking Instead of Pessimistic (`FOR UPDATE`)

**Considered:** Use version columns and retry on conflict.

**Rejected:** For financial operations, pessimistic locking guarantees no overdraw rather than detecting it after the fact.

---

## Edge Case Handling

| Scenario | Handling |
|---|---|
| **Double wheel creation** | `GameEngine` checks `this.activeGameId` — throws error if wheel already exists |
| **Invalid input** | Validator middleware rejects missing/invalid `adminId`, `userId`, `entryFee` with 400 status |
| **Negative entry fee** | `validateJoinWheel` rejects `entryFee <= 0` before reaching the service layer |
| **Join with insufficient funds** | `SELECT ... FOR UPDATE` checks balance atomically; transaction rolls back on failure |
| **Concurrent join requests overdrawing** | Row-level lock (`FOR UPDATE`) serializes access; second request sees updated balance |
| **Force-start with < 3 players** | Game auto-aborts with reason |
| **All players eliminated (0 alive)** | `processElimination` handles both `alive.length === 1` and `alive.length === 0` |
| **Same user joining twice** | Composite primary key `(wheel_id, user_id)` prevents duplicates (constraint error) |
| **Server crash during payout** | MySQL transaction ensures atomicity — either all payout operations succeed or none do |
| **No game config row** | Seeded in `database/seed.sql`; `ConfigModel` throws if missing |

---

## Known Limitations & Future Improvements

| Limitation | Improvement |
|---|---|
| Single game at a time | Support multiple concurrent wheels with game ID routing |
| No user authentication | Add JWT-based auth with roles (admin/player) |
| No refund implementation | Implement full refund on abort (reverse entry fee transactions) |
| In-memory game state | Move to Redis for crash recovery and horizontal scaling |
| No unit/integration tests | Add Jest test suite with mocked DB |
| Entry fee not server-enforced | Should be a fixed amount or validated range |
| No graceful shutdown | Add process signal handlers to complete in-flight games |
| No rate limiting | Add express-rate-limit to prevent API abuse |

---

## License

ISC
