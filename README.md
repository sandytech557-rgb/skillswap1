# SkillSwap – Peer Skill Exchange & Time-Credit Platform

**SkillSwap** is a full-stack peer-to-peer skill exchange platform where students teach skills they know, learn skills they need, and exchange learning time using **time-credits** instead of money.

---

## Tech Stack

### Frontend
- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **React Router DOM v7**
- **Framer Motion** (page transitions, staggered card animations, modal & sidebar motion)
- **Lucide React** (icons)
- **LocalStorage** persistence for seamless Demo Mode

### Backend & Database
- **Node.js** + **Express.js 5**
- **MongoDB Atlas** + **Mongoose 9**
- **JWT (`jsonwebtoken`)** + **Password Hashing (`bcryptjs`)**
- **Vercel Serverless Function** entry (`api/index.js`) + SPA routing (`vercel.json`)

---

## Core Features

### 1. Dual Operating Modes (Demo Mode + Real Account Mode)
- **Demo Mode (No Login Required)**: Switch instantly between 4 fictional demo members (`Aman Sharma`, `Priya Verma`, `Rahul Singh`, `Neha Gupta`). Every new member starts with **10 credits**, and switching members synchronizes their wallet, transaction history, sessions, and mentor offers. Includes a **Reset Demo Data** button.
- **Real Account Mode**: Register and sign in via JWT-authenticated endpoints with bcrypt-hashed passwords.

### 2. Skill Marketplace (`/marketplace`)
- 12+ pre-seeded skill offers across 7 categories: `Programming`, `Web Development`, `Design`, `Communication`, `Languages`, `Music`, and `Academics`.
- Search by skill title or mentor name, filter by category and skill level (`Beginner`, `Intermediate`, `Advanced`), and sort by rating or credit cost (`1–5` credits).
- Personalized **Recommended Skills** based on previous bookings.
- `Fully Booked` badges & disabled booking buttons when no slots remain, plus self-booking prevention.
- Interactive 7-day time-slot booking modal with unique booking ID generation (`BK-...`).

### 3. Credit Wallet (`/wallet`)
- Animated credit balance counter, total credits earned, and net credits spent.
- Full auditable transaction ledger (`Booking`, `Refund`, `Earning`) with timestamps, related session titles, and descriptions.
- **CSV Export** for transaction history.

### 4. My Sessions (`/sessions`)
- Filterable session views (`All`, `Booked`, `Completed`, `Cancelled`).
- Time-aware cancellation rules:
  - **≥ 2 hours before start**: 100% credit refund.
  - **< 2 hours before start**: 50% credit refund (rounded down).
  - Cancelled slots immediately reopen for other learners.
  - Completed sessions cannot be cancelled.
- One-time **1–5 star rating** for completed sessions that updates the skill offer's average rating.

### 5. Mentor Desk (`/mentor`)
- Create and publish new skill offers with validation (non-empty title, valid category/level, `30` or `60` min duration, `1–5` credit cost, and at least one future time slot).
- View incoming bookings sorted by start time.
- Mark sessions **Completed** (allowed only after the scheduled start time) to transfer credits to the mentor's wallet with duplicate-earning prevention.
- **Top Mentors Leaderboard**.

### 6. Multi-Template & Dark Mode Design System
- Switchable design templates persisted in `localStorage`:
  - **Premium SaaS** (indigo/violet gradients, glassmorphism, soft shadows)
  - **Minimal Modern** (clean neutral surfaces, thin borders, minimal shadows)
  - **Creative EdTech** (warm colorful accents and vibrant gradients)
- Independent **Light / Dark Mode** toggle supporting every template.
- Responsive collapsible desktop sidebar and mobile drawer navigation.

---

## Business & Financial Rules Enforced
- Every new member starts with exactly **10 credits**.
- Session cost is strictly **1–5 credits**.
- Maximum **3 active (`Booked`) bookings** per learner at any time.
- Blocks self-booking, duplicate slot bookings, past time slots, insufficient credits, and overlapping session times.
- Wallet balance always reconciles with `startingCredits + sum(transactions)` and never goes negative.
- Mentor earnings are transferred **only once** upon session completion after the session's start time.

---

## Project Structure

```text
skill/
├── api/
│   └── index.js                  # Vercel serverless handler wrapping Express
├── backend/
│   ├── config/db.js              # MongoDB Mongoose connection
│   ├── controllers/              # Route handlers (auth, skill, wallet, booking, review, notification)
│   ├── middleware/               # JWT / demo user resolver & error handler
│   ├── models/                   # Mongoose schemas (User, Skill, TimeSlot, Booking, Transaction, Review, Notification)
│   ├── routes/                   # Express REST API routers
│   ├── services/                 # Atomic booking & wallet services
│   ├── server.js                 # Express app setup
│   └── .env.example              # Environment variable template
├── src/
│   ├── components/               # Layout, AnimatedCounter, ToastContainer
│   ├── config/themes.js          # Centralized theme registry
│   ├── context/SkillSwapContext.jsx
│   ├── data/seedData.js          # Demo members & initial skill offers
│   ├── pages/                    # LandingPage, MarketplacePage, WalletPage, SessionsPage, MentorDeskPage
│   ├── services/api.js           # Frontend REST API client
│   ├── utils/skillSwapEngine.js  # Centralized booking/wallet/validation engine
│   ├── App.jsx
│   └── index.css                 # Tailwind v4 + CSS variable theme system
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## REST API Endpoints

| Resource | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `GET /api/auth/demo-members` |
| **Skills** | `GET /api/skills`, `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id` |
| **Wallet** | `GET /api/wallet` |
| **Bookings** | `GET /api/bookings/slots/:skillId`, `POST /api/bookings`, `POST /api/bookings/:id/cancel`, `POST /api/bookings/:id/complete`, `GET /api/bookings/learner`, `GET /api/bookings/mentor` |
| **Reviews** | `POST /api/reviews`, `GET /api/reviews/:skillId` |
| **Notifications** | `GET /api/notifications`, `PATCH /api/notifications/:id/read` |

---

## Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Frontend (Demo Mode works immediately)
```bash
npm run dev
```

### 3. Optional: Run Backend with MongoDB Atlas
1. Copy `backend/.env.example` to `backend/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/skillswap?retryWrites=true&w=majority
   JWT_SECRET=replace_with_a_strong_random_secret
   CLIENT_URL=http://localhost:5173
   ```
2. Start the backend server:
   ```bash
   node backend/server.js
   ```

### 4. Production Build
```bash
npm run build
```

---

## Deploying to Vercel

1. Push the repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new) with **Framework Preset** set to **Vite** and **Root Directory** as `./`.
3. *(Optional, for MongoDB & JWT)* Add `MONGODB_URI` and `JWT_SECRET` under **Environment Variables**.
4. Click **Deploy**. Both the Vite SPA and `/api/*` serverless routes are configured automatically via `vercel.json` and `api/index.js`.
