# 🌿 ThreadSwap — Sustainable Clothing Exchange & Barter Marketplace

> **Unified Mentor MERN Stack Internship Project**  
> A full-stack sustainable fashion platform enabling direct peer-to-peer clothing swaps, algorithmic fair value calculation, location-based proximity matching, real-time negotiation chat, and administrative moderation.

---

## 📖 Table of Contents
1. [Project Overview & Problem Statement](#project-overview--problem-statement)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Dual-Mode Architecture (MongoDB + Resilient In-Memory Fallback)](#dual-mode-architecture)
5. [Quick Start & Installation](#quick-start--installation)
6. [Pre-Seeded Demo Accounts](#pre-seeded-demo-accounts)
7. [API Endpoint Reference](#api-endpoint-reference)
8. [Project Structure](#project-structure)
9. [Product Requirements Document (PRD)](#product-requirements-document-prd)

---

## 🌍 Project Overview & Problem Statement

Fast fashion has led to exponential textile waste, heavy carbon emissions, and water pollution. Many people have wearable garments in good condition hanging unused in their closets, yet traditional resale platforms (Poshmark, Depop, ThredUp) enforce complex pricing structures and take high percentage commission fees.

**ThreadSwap** provides a cashless, community-driven barter economy model:
* **Zero Cash Required:** Users trade pre-loved garments directly with other swappers.
* **Algorithmic Fair Valuation:** An unbiased valuation engine estimates clothing value based on brand tier, garment type, and physical condition to prevent mismatched exchanges.
* **Local Zero-Carbon Swapping:** Geo-proximity filtering lets users swap locally in public safe exchange zones, eliminating delivery emissions.
* **Environmental Impact Ledger:** Tracks kilograms of textile waste diverted and CO2 emissions prevented in real-time.

---

## ✨ Key Features

### 1. User Module & Eco-Impact Ledger
* JWT-based authentication with bcrypt-hashed passwords.
* User profiles with location (city, state, coordinates), bio, avatar, and contact details.
* **Personal Environmental Ledger:** Automatically tracks garments swapped, textile waste diverted ($\text{kg}$), and $\text{CO}_2$ emissions avoided.

### 2. Clothing Listing & Multi-Filter Catalog
* Multi-attribute clothing listings: Garment Title, Description, Category, Clothing Type, Size, Brand, Brand Tier, Physical Condition, Barter Value, and Photo Gallery.
* Real-time search and filtering by Category (`Women`, `Men`, `Unisex`, `Kids`, `Outerwear`, `Footwear`, `Accessories`), Clothing Type, Size, Condition, and Valuation Sorting.
* Ability to edit, delete, or mark items as `available`, `swap_pending`, or `swapped`.

### 3. Swap Request Workflow
* Propose 1-to-1 clothing swaps by offering an item from your own wardrobe in exchange for another user's item.
* Live fairness assessment meter compares the two garments' barter values and calculates variance percentages.
* Stepper lifecycle management: `pending` $\rightarrow$ `accepted` $\rightarrow$ `negotiating` $\rightarrow$ `in_transit` $\rightarrow$ `completed`.

### 4. Real-Time Negotiation Chat
* Direct messaging between trade partners with Socket.io real-time broadcast and 3-second REST polling fallback.
* Top barter summary bar showing both garments and values throughout the negotiation.
* **Two-Way Agreement Confirmation Trigger:** Both swappers must confirm agreed terms before proceeding to exchange.
* Courier package tracking code inputs (e.g., USPS, FedEx).
* Quick action to report issues or raise disputes directly to platform moderators.

### 5. Algorithmic Swap Value Calculator
* **Garment Estimator:** Calculates fair barter credit value using category baselines, brand prestige factors (Luxury 3.5x, Premium 2.0x, High Street 1.2x, Vintage 1.8x, Fast Fashion 0.8x), and physical condition retention.
* **Barter Fairness Meter:** Compares any two garments side-by-side with equity scores and trade advice.
* **Marketplace Match Finder:** Automatically queries the live catalog for garments within $\pm 25\%$ barter value.

### 6. Location-Based Matching
* Haversine distance proximity filtering ($5\text{km}$, $10\text{km}$, $25\text{km}$, $50\text{km}$).
* City/borough presets (Manhattan, Brooklyn, Queens, Jersey City).
* **Safe Exchange Meetup Spots:** Curated suggestions for public, well-lit meetup locations (e.g., Bryant Park Reading Room, Brooklyn Public Library Central Branch).

### 7. Administrator Management Center
* **Platform KPIs:** Registered users, active listings, completed swaps, conversion rate, and total textile waste diverted in kilograms.
* **User Management:** Directory of swappers with instant user account suspension and reactivation toggles.
* **Listing Moderation:** Review catalog garments with one-click moderator flagging and deletion.
* **Dispute Resolution Center:** Investigate reported trade conflicts and record official administrator resolution notes.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Lucide React Icons, Socket.io Client |
| **Backend** | Node.js, Express.js 4, Socket.io 4, JSONWebToken, BcryptJS, CORS, Dotenv |
| **Database** | MongoDB / Mongoose Schemas + Resilient In-Memory Dual Store |
| **Architecture** | RESTful API, Real-Time WebSockets, Component-Based UI, Mobile Responsive |

---

## 🚀 Dual-Mode Architecture

To guarantee smooth demonstration, evaluation, and grading on any machine, the backend features a **Resilient Dual-Mode Storage Layer**:
1. **MongoDB Live Mode:** If MongoDB is running locally (`mongodb://localhost:27017/clothing_swap`) or via cloud URI (`MONGODB_URI`), the backend connects and executes full Mongoose queries.
2. **Resilient In-Memory Mode:** If MongoDB is not installed or unreachable, the server automatically activates the dual in-memory store pre-populated with realistic test users, active clothing listings, ongoing swaps, chat messages, and dispute logs. **All API endpoints, calculations, chat, and admin tools remain 100% operational out of the box.**

---

## ⚡ Quick Start & Installation

### Prerequisites
* **Node.js** (v18.0.0 or higher recommended)
* **npm** (v9.0.0 or higher)

### 1. Clone or Open the Workspace
```bash
cd C:\Users\apabr\.gemini\antigravity\scratch\clothing-swap-marketplace
```

### 2. Backend Setup
```bash
cd backend
npm install
npm start
```
* Backend API will start on: **`http://localhost:5000`**
* Test health endpoint: **`http://localhost:5000/api/health`**
* *(Optional)* To seed a live MongoDB instance: `npm run seed`

### 3. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
* Frontend client will launch on: **`http://localhost:5173`**

---

## ▲ Deploying to Vercel

This repository is pre-configured for **Vercel** out of the box using [vercel.json](file:///C:/Users/apabr/.gemini/antigravity/scratch/clothing-swap-marketplace/vercel.json) and the serverless entrypoint [api/index.js](file:///C:/Users/apabr/.gemini/antigravity/scratch/clothing-swap-marketplace/api/index.js).

### Option A: Single Unified Full-Stack Deployment (Recommended)
Deploy both the Vite React frontend and the Express API under one Vercel project (zero CORS setup required):

1. Push the project to GitHub/GitLab/Bitbucket, or install the Vercel CLI (`npm i -g vercel`).
2. Import the repository root (`clothing-swap-marketplace`) in Vercel.
3. Add **Environment Variables** in Vercel Project Settings:
   * `MONGODB_URI` — Your **MongoDB Atlas** connection string (e.g., `mongodb+srv://user:pass@cluster.mongodb.net/clothing_swap?retryWrites=true&w=majority`).
     * *Note:* On first request to a fresh empty MongoDB Atlas database, [db.js](file:///C:/Users/apabr/.gemini/antigravity/scratch/clothing-swap-marketplace/backend/src/config/db.js) automatically seeds the demo users, listings, swaps, messages, and disputes.
     * *Note:* If `MONGODB_URI` is omitted on Vercel, the API falls back to the in-memory store, which is ephemeral across serverless cold starts.
   * `JWT_SECRET` — A strong random secret for signing JWT tokens.
4. Click **Deploy** (or run `vercel --prod` from the project root).
   * Vercel uses `vercel.json` to install both `backend` and `frontend` dependencies, build `frontend/dist`, and route `/api/*` requests to `api/index.js`.

### Option B: Separate Frontend & Backend Projects on Vercel
* **Backend project:** Set Root Directory to `backend` (uses `backend/vercel.json` and `backend/api/index.js`), and configure `MONGODB_URI` and `JWT_SECRET`.
* **Frontend project:** Set Root Directory to `frontend` (uses `frontend/vercel.json`), and set `VITE_API_URL=https://<your-backend-project>.vercel.app/api`.

> **Note on Negotiation Chat:** Because Vercel Serverless Functions are stateless and do not host persistent WebSockets, the chat UI polls `/api/chat/:swapId` every 3 seconds automatically while `server.js` retains Socket.io for traditional Node hosting.

---

## 👤 Pre-Seeded Demo Accounts

You can log in instantly using the **"Demo Switcher"** in the top navigation bar, or manually with the credentials below:

| Name | Role | Email | Password | Location | Special Focus |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Sophia Martinez** | User | `sophia@eco.com` | `user123` | Brooklyn, NY | Vintage denim & dresses |
| **Liam Chen** | User | `liam@eco.com` | `user123` | Manhattan, NY | Fleece pullovers & sneakers |
| **Emma Watson** | User | `emma@eco.com` | `user123` | Queens, NY | Trench coats & cashmere |
| **Noah Patel** | User | `noah@eco.com` | `user123` | Jersey City, NJ | Workwear & 501 jeans |
| **Admin Moderator** | Admin | `admin@threadswap.com` | `admin123` | HQ New York | Full access to Admin Panel |

---

## 📡 API Endpoint Reference

### Authentication (`/api/auth`)
* `POST /api/auth/register` — Register a new swapper account
* `POST /api/auth/login` — Sign in and receive JWT token
* `GET  /api/auth/profile` — Get authenticated user profile *(Protected)*
* `PUT  /api/auth/profile` — Update user profile & location *(Protected)*

### Listings (`/api/listings`)
* `GET    /api/listings` — Query catalog with filters (`search`, `category`, `clothingType`, `condition`, `brandTier`, `lat`, `lng`, `maxDistanceKm`, `sortBy`)
* `GET    /api/listings/:id` — Get single listing details with owner info
* `POST   /api/listings` — Create a new clothing listing *(Protected)*
* `PUT    /api/listings/:id` — Update listing details *(Protected)*
* `DELETE /api/listings/:id` — Remove clothing listing *(Protected)*

### Swaps & Trades (`/api/swaps`)
* `POST   /api/swaps` — Initiate a swap request offering an item *(Protected)*
* `GET    /api/swaps/my-swaps` — Retrieve user's incoming and outgoing swap requests *(Protected)*
* `GET    /api/swaps/:id` — Get swap details and status *(Protected)*
* `PUT    /api/swaps/:id/status` — Update swap status (`accepted`, `rejected`, `in_transit`, `completed`) *(Protected)*
* `PUT    /api/swaps/:id/confirm` — Confirm swap agreement terms *(Protected)*
* `PUT    /api/swaps/:id/courier` — Update courier tracking details *(Protected)*

### Negotiation Chat (`/api/chat`)
* `GET  /api/chat/:swapId` — Retrieve message history for a swap *(Protected)*
* `POST /api/chat/:swapId` — Send message / agreement proposal *(Protected)*

### Value Calculator (`/api/calculator`)
* `POST /api/calculator/estimate` — Calculate garment barter value
* `POST /api/calculator/compare` — Compare two items side-by-side
* `GET  /api/calculator/fair-matches` — Find marketplace matches within barter range

### Administrator & Moderation (`/api/admin`)
* `GET /api/admin/kpis` — Aggregate platform metrics & KPIs *(Admin Only)*
* `GET /api/admin/users` — List registered users *(Admin Only)*
* `PUT /api/admin/users/:id/suspend` — Toggle user suspension *(Admin Only)*
* `GET /api/admin/disputes` — List reported trade disputes *(Admin Only)*
* `PUT /api/admin/disputes/:id/resolve` — Submit administrator dispute resolution *(Admin Only)*
* `PUT /api/admin/listings/:id/flag` — Flag or unflag a listing *(Admin Only)*

---

## 📂 Project Structure

```
clothing-swap-marketplace/
├── PRD.md                       # Comprehensive Product Requirements Document
├── README.md                    # Project documentation & quick start guide
├── package.json                 # Monorepo root scripts
│
├── backend/                     # Node.js Express REST & WebSocket API
│   ├── .env.example             # Environment variables template
│   ├── package.json             # Backend dependencies
│   ├── server.js                # Express & Socket.io server bootstrap
│   ├── test-api.js              # Automated integration test suite
│   └── src/
│       ├── config/              # Configuration & environment loader
│       ├── controllers/         # Business logic controllers
│       │   ├── adminController.js
│       │   ├── authController.js
│       │   ├── calculatorController.js
│       │   ├── chatController.js
│       │   ├── listingController.js
│       │   └── swapController.js
│       ├── middleware/          # JWT protect & adminOnly middleware
│       ├── models/              # Mongoose database schemas
│       │   ├── Dispute.js
│       │   ├── Listing.js
│       │   ├── Message.js
│       │   ├── SwapRequest.js
│       │   └── User.js
│       ├── routes/              # Express API route declarations
│       ├── seed/                # Seed runner & initial mock dataset
│       └── services/            # Dual-mode store & valuation algorithm
│           ├── store.js         # Mongoose & in-memory dual database service
│           └── valueCalculator.js # Barter valuation & Haversine distance engine
│
└── frontend/                    # Vite React Single Page Application
    ├── index.html               # HTML entry point with Plus Jakarta Sans
    ├── package.json             # Frontend dependencies
    ├── postcss.config.js
    ├── tailwind.config.js       # Tailwind CSS theme with sustainable colors
    ├── vite.config.js           # Vite development & API proxy config
    └── src/
        ├── App.jsx              # Main application router & view coordinator
        ├── index.css            # Tailwind directives & custom styling
        ├── main.jsx             # React DOM root & AuthProvider mount
        ├── context/
        │   └── AuthContext.jsx  # Auth state, login/register, demo persona switcher
        ├── services/
        │   └── api.js           # Centralized HTTP client with JWT interceptor
        └── components/          # Reusable modern UI components
            ├── AdminPanelView.jsx       # Admin analytics & moderation
            ├── AuthModal.jsx            # Sign in / register & demo logins
            ├── CreateListingModal.jsx   # List garment with live value estimate
            ├── DisputeModal.jsx         # File swap issue / dispute
            ├── Footer.jsx               # Sustainable mission footer
            ├── ImpactBanner.jsx         # Live collective eco-impact counters
            ├── ListingCard.jsx          # Garment card with value & location
            ├── ListingModal.jsx         # Expanded garment detail modal
            ├── LocationMatchView.jsx    # Proximity matching & safe meetup spots
            ├── MySwapsView.jsx          # Swap proposals & lifecycle stepper
            ├── Navbar.jsx               # Top navigation & demo switcher
            ├── NegotiationChatModal.jsx # Real-time chat & agreement confirmation
            ├── SwapCalculatorView.jsx   # Valuation tool, comparison & matcher
            └── UserProfileView.jsx      # Personal eco ledger & wardrobe manager
```

---

## 📄 Product Requirements Document (PRD)

For in-depth product requirements, user personas, mathematical valuation formulas, database entity diagrams, and future roadmap phases, see the complete [PRD.md](file:///C:/Users/apabr/.gemini/antigravity/scratch/clothing-swap-marketplace/PRD.md).

---

## 🌿 Sustainable Fashion Impact

Every garment swapped on ThreadSwap saves approximately **$1.2\text{ kg}$ of textile waste** from incinerators and landfills, and avoids **$15.0\text{ kg}$ of carbon dioxide manufacturing emissions**. Swap your style, eliminate waste, and contribute to the circular economy!
