# 🌿 Product Requirements Document (PRD)
## Clothing Exchange & Swap Marketplace (ThreadSwap)

**Project Type:** Unified Mentor Full-Stack MERN Internship Project  
**Author:** Full-Stack Developer & Sustainable Fashion Technologist  
**Version:** 1.0.0 (Phase 1 MVP)  
**Status:** Approved & Implemented  
**Date:** November 2026  

---

## 1. Executive Summary & Problem Context

### 1.1 Context
Fast fashion has triggered an unprecedented surge in clothing consumption worldwide. Mass garment production has accelerated textile waste, microplastic shedding, and heavy water and carbon footprints. Consumers frequently have closets filled with garments in good or pristine condition that are no longer worn. 

Traditional e-commerce platforms (Amazon, eBay) and second-hand resale platforms (Poshmark, Depop, ThredUp) focus predominantly on financial transactions, which often involve hefty listing fees, complicated pricing algorithms, seller commission cuts, and transactional friction.

### 1.2 The Problem
* **High Barrier to Clothing Reuse:** People have wearable, stylish garments but lack convenient, cash-free avenues to exchange them.
* **Resale Complexity & Seller Fees:** Traditional resale platforms deduct 15–20% commissions and require complex pricing strategies.
* **Scarcity of True Barter Platforms:** Dedicated circular barter platforms for clothing are rare.
* **Carbon Overhead in Long-Distance Shipping:** Typical marketplaces ignore hyper-local swap opportunities that could eliminate shipping emissions entirely.

### 1.3 The Solution: ThreadSwap
**ThreadSwap** is a dedicated peer-to-peer Clothing Exchange and Swap Marketplace built on the **MERN stack** (MongoDB, Express, React, Node.js) with real-time Socket.io communication. The platform enables users to list pre-loved clothing, discover matching garments from others, negotiate terms via live chat, assess swap equity using an algorithmic **Swap Value Calculator**, and coordinate either **localized zero-carbon handoffs** or **courier shipping**.

---

## 2. Primary & Secondary Objectives

### 2.1 Primary Objectives
1. **Zero-Monetary Barter Economy:** Provide an intuitive platform for direct 1-to-1 clothing swaps without monetary transactions.
2. **Promote Sustainable Fashion:** Quantify and display collective environmental benefits (kilograms of textile waste diverted from landfills and kilograms of CO2 avoided).
3. **Algorithmic Fair Swap Valuation:** Offer an unbiased estimate of clothing value based on garment category, brand tier, and physical condition.
4. **Location-Based Proximity Matching:** Allow users to filter garments by geographic radius (5km to 50km) and suggest vetted safe local exchange spots.

### 2.2 Secondary Objectives
1. **Interactive Negotiation Chat:** Facilitate real-time messaging between swappers with formal agreement confirmation triggers.
2. **Comprehensive Admin Governance:** Equip platform moderators with analytics, user account management, listing moderation, and a dispute resolution center.
3. **Courier Integration Support:** Provide domestic package tracking inputs for remote users.
4. **Community Trust Scoring:** Maintain user accountability through condition transparency and dispute tracking.

---

## 3. Scope of Work

### 3.1 In Scope (Phase 1 MVP)
* **Authentication & Profile:** JWT-based user registration, authentication, profile management, and personal eco-impact counters.
* **Clothing Listing Management:** Multi-attribute garment listing (title, description, category, size, brand, brand tier, condition, value estimate, multiple images, city/state).
* **Swap Request Workflow:** Selection of offered item against requested item with dynamic fairness analysis.
* **Negotiation Chat:** Real-time messaging with agreement status tracking, tracking number recording, and dispute filing.
* **Swap Value Calculator:** Automated valuation engine, side-by-side barter comparison tool, and marketplace match finder.
* **Location-Based Discovery:** Distance-based filtering (Haversine formula), neighborhood presets, and safe meetup spot suggestions.
* **Admin Moderator Dashboard:** KPI metric cards, user suspension toggles, listing flagging/deletion, and dispute resolution.

### 3.2 Out of Scope (Future Phases)
* Online payment gateway / escrow cash balancing (deferred to Phase 2).
* AI-driven computer vision garment flaw detection.
* Virtual Augmented Reality (AR) 3D clothing try-on.
* Native iOS / Android mobile applications (Phase 1 features a fully responsive PWA-ready web app).

---

## 4. User Personas

| Persona | Demographics | Motivation | Pain Point |
| :--- | :--- | :--- | :--- |
| **Sophia (Circular Trendsetter)** | 24, Graphic Designer, Brooklyn | Wants unique vintage pieces without buying new fast fashion. | Dislikes high commission fees on resale apps. |
| **Liam (Minimalist Wardrobe Swapper)** | 28, Software Engineer, Manhattan | Downsizing closet; looking to trade outdoor gear and sweaters. | Wants quick, local, safe trades in public Midtown spots. |
| **Emma (Eco-Conscious Fashionista)** | 27, Stylist, Queens | Wants to refresh statement coats and dresses each season. | Worried about unfair trades where item values are mismatched. |
| **Admin Moderator** | Platform Ops Team | Ensuring trust, eliminating inappropriate listings, and resolving disputes. | Needs rapid dispute resolution tools and KPI analytics. |

---

## 5. Functional Requirements Specification

### 5.1 User Module (FR-USER)
* **FR-USER-01:** System must allow users to register with name, email, password, and location (city, state, postal code, coordinates).
* **FR-USER-02:** Passwords must be hashed using `bcryptjs` with a minimum salt rounds of 10.
* **FR-USER-03:** System must issue JSON Web Tokens (JWT) upon successful login with 7-day expiration.
* **FR-USER-04:** Users can view and edit their profile details (bio, phone number, location, avatar).
* **FR-USER-05:** System must compute and display individual user eco-metrics:
  * Swaps Completed = $N$
  * Textile Diverted = $N \times 1.2 \text{ kg}$
  * CO2 Avoided = $N \times 15.0 \text{ kg}$

### 5.2 Clothing Listing Module (FR-LIST)
* **FR-LIST-01:** Users can create clothing listings with: Title, Description, Category, Clothing Type, Size, Brand, Brand Tier, Condition, Barter Value, Location, and Image URLs.
* **FR-LIST-02:** Supported Categories: `Women`, `Men`, `Unisex`, `Kids`, `Outerwear`, `Footwear`, `Accessories`.
* **FR-LIST-03:** Supported Brand Tiers:
  * `Luxury` (Gucci, Prada, Burberry) — 3.5x multiplier
  * `Premium` (Patagonia, Reformation, Ralph Lauren, COS) — 2.0x multiplier
  * `High Street` (Zara, Levi's, Nike, Adidas) — 1.2x multiplier
  * `Fast Fashion` (H&M, Shein, Forever 21) — 0.8x multiplier
  * `Vintage` (Authentic 80s/90s retro items) — 1.8x multiplier
* **FR-LIST-04:** Supported Conditions: `Brand New with Tags` (1.0x), `Like New` (0.85x), `Gently Used` (0.65x), `Well Worn` (0.40x).
* **FR-LIST-05:** Listing statuses include: `available`, `swap_pending`, `swapped`, `reserved`.
* **FR-LIST-06:** Users can edit or delete their own listings. Admin moderators can remove any listing.

### 5.3 Swap Request Module (FR-SWAP)
* **FR-SWAP-01:** Authenticated users can initiate a swap proposal on any available listing by choosing an item from their own available inventory.
* **FR-SWAP-02:** System calculates barter fairness comparison score and variance percentage.
* **FR-SWAP-03:** User specifies exchange method: `local_meetup` or `courier_shipping`.
* **FR-SWAP-04:** Swap lifecycle follows strict state machine transitions:
  $$\text{pending} \longrightarrow \text{accepted} \longrightarrow \text{negotiating} \longrightarrow \text{in\_transit} \longrightarrow \text{completed}$$
  (or $\text{rejected}$ / $\text{cancelled}$)
* **FR-SWAP-05:** When a swap is marked `completed`, both listings transition to `swapped`, and eco-impact stats automatically increment.

### 5.4 Negotiation Chat Module (FR-CHAT)
* **FR-CHAT-01:** Direct real-time chat between the two participants of an active swap request.
* **FR-CHAT-02:** Visual barter overview displayed at the top showing both garments and estimated values.
* **FR-CHAT-03:** Agreement Confirmation Trigger:
  * Requester clicks "Confirm Agreement" $\rightarrow$ `requesterConfirmed: true`
  * Owner clicks "Confirm Agreement" $\rightarrow$ `ownerConfirmed: true`
  * When both confirm, status updates to `in_transit`.
* **FR-CHAT-04:** Courier shipping tracking code update mechanism.
* **FR-CHAT-05:** "Report Issue / Dispute" modal launcher directly inside the chat window.

### 5.5 Swap Value Calculator Module (FR-CALC)
* **FR-CALC-01:** **Valuation Algorithm:** Computes estimated dollar/credit barter equivalence:
  $$\text{Value} = \max\left(10, \; \text{BaseCategoryValue} \times \text{BrandTierFactor} \times \text{ConditionFactor}\right)$$
* **FR-CALC-02:** **Fairness Assessment:** Compares Item A vs Item B:
  $$\text{Variance \%} = \frac{|\text{Value}_A - \text{Value}_B|}{\max(\text{Value}_A, \text{Value}_B)} \times 100$$
  * $\le 20\%$ variance $\rightarrow$ "Fair Swap" (Equitable trade)
  * $> 20\%$ variance $\rightarrow$ Favors Target Owner or Favors Requester
* **FR-CALC-03:** **Marketplace Match Finder:** Queries catalog for listings within $\pm 25\%$ value range.

### 5.6 Location-Based Matching Module (FR-LOC)
* **FR-LOC-01:** Filters listings by distance from user coordinates using the Haversine formula:
  $$d = 2R \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
* **FR-LOC-02:** Dynamic radius filtering (5km, 10km, 25km, 50km).
* **FR-LOC-03:** Vetted safe exchange spot recommendations (Public libraries, community center plazas, high-visibility transit hubs).

### 5.7 Admin Module (FR-ADMIN)
* **FR-ADMIN-01:** Platform analytics overview (Total Users, Active Listings, Completed Swaps, Eco diversion in kg).
* **FR-ADMIN-02:** User account moderation (view accounts, toggle active/suspended status).
* **FR-ADMIN-03:** Garment catalog moderation (flag inappropriate items, permanent removal).
* **FR-ADMIN-04:** Dispute Resolution Center:
  * Review user dispute submissions (reason, details, timestamps).
  * Update status to `resolved`, `dismissed`, or `under_review`.
  * Record official administrator resolution notes.

---

## 6. Non-Functional Requirements (NFRs)

* **NFR-SEC-01 (Security):** All passwords hashed with bcrypt. JWT tokens stored securely. Route protection middleware on sensitive endpoints.
* **NFR-PERF-01 (Performance):** REST API response latency $< 120\text{ms}$ on standard queries.
* **NFR-RES-01 (Resilience & Dual-Mode):** Backend automatically falls back to an in-memory pre-seeded mock store if a local MongoDB service is unavailable, guaranteeing uninterrupted demonstration and grading.
* **NFR-UI-01 (Responsive Design):** Mobile-first design implemented using Tailwind CSS; fully optimized across mobile, tablet, and desktop screens.
* **NFR-REL-01 (Real-Time Communication):** Socket.io events with automatic 3-second REST polling fallback for message delivery resilience.

---

## 7. System Architecture & Tech Stack

```
+--------------------------------------------------------------------------+
|                        REACT CLIENT (Vite + Tailwind CSS)                 |
|  - Navbar & Eco Impact Header       - Garment Detail & Create Modals     |
|  - Catalog & Multi-Filter Grid      - Real-Time Negotiation Chat         |
|  - Value Calculator & Matcher       - Admin Control Center               |
|  - Location Proximity Explorer      - Auth & Quick Demo Personas         |
+------------------------------------+-------------------------------------+
                                     |  HTTP REST & WebSocket (Socket.io)
                                     v
+--------------------------------------------------------------------------+
|                         NODE.JS / EXPRESS.JS BACKEND                     |
|  - Auth Middleware & JWT Verifier   - Swap State Machine & Agreement     |
|  - Value Valuation Engine           - Haversine Geo Proximity Calculator |
|  - Admin & Moderation Controller    - Socket.io Event Broadcaster        |
+------------------------------------+-------------------------------------+
                                     |
               +---------------------+---------------------+
               |                                           |
               v                                           v
    [ MongoDB / Mongoose ]                    [ Resilient Dual Store ]
    Production Persistent DB                  In-Memory Pre-Seeded Store
```

### Technology Breakdown:
* **Frontend:** React 18, Vite 5, Tailwind CSS 3, Lucide React icons, Socket.io Client.
* **Backend:** Node.js, Express.js 4, Socket.io 4, JSONWebToken, BcryptJS, CORS, Dotenv.
* **Database Layer:** MongoDB with Mongoose Schemas + In-Memory Dual-Store Fallback.

---

## 8. Database Schema & Data Models

### 8.1 Users Collection (`User`)
```json
{
  "_id": "ObjectId",
  "name": "Sophia Martinez",
  "email": "sophia@eco.com",
  "password": "hashed_password",
  "role": "user", // "user" | "admin"
  "avatar": "https://images.unsplash.com/...",
  "bio": "Vintage hunter and circular fashion enthusiast.",
  "phone": "+1 718-555-0142",
  "location": {
    "city": "Brooklyn",
    "state": "NY",
    "postalCode": "11201",
    "country": "USA",
    "coordinates": { "lat": 40.6782, "lng": -73.9442 }
  },
  "ecoImpact": {
    "itemsSwapped": 8,
    "textileSavedKg": 9.6,
    "co2SavedKg": 120
  },
  "isSuspended": false,
  "createdAt": "ISODate"
}
```

### 8.2 Clothing Listings Collection (`Listing`)
```json
{
  "_id": "ObjectId",
  "title": "Vintage 90's Levi's Sherpa Trucker Denim Jacket",
  "description": "Authentic vintage Levi Strauss trucker jacket with warm sherpa lining.",
  "category": "Outerwear",
  "clothingType": "Jacket",
  "size": "M",
  "brand": "Levi's",
  "brandTier": "Vintage",
  "condition": "Like New",
  "estimatedValue": 85,
  "images": ["https://images.unsplash.com/..."],
  "owner": "ObjectId (ref User)",
  "location": {
    "city": "Brooklyn",
    "state": "NY",
    "coordinates": { "lat": 40.6782, "lng": -73.9442 }
  },
  "status": "available", // "available" | "swap_pending" | "swapped" | "reserved"
  "isFeatured": true,
  "isFlagged": false,
  "tags": ["vintage", "denim", "levis"],
  "createdAt": "ISODate"
}
```

### 8.3 Swap Requests Collection (`SwapRequest`)
```json
{
  "_id": "ObjectId",
  "requester": "ObjectId (ref User)",
  "owner": "ObjectId (ref User)",
  "targetListing": "ObjectId (ref Listing)",
  "offeredListing": "ObjectId (ref Listing)",
  "status": "negotiating", // "pending" | "accepted" | "negotiating" | "in_transit" | "completed" | "rejected"
  "requesterNote": "Trading classic workwear jacket for your sherpa.",
  "fairnessComparison": {
    "targetValue": 85,
    "offeredValue": 80,
    "difference": 5,
    "fairnessVerdict": "Fair Swap"
  },
  "exchangeMethod": "local_meetup",
  "meetupLocation": "Brooklyn Bridge Park Pier 1",
  "courierTracking": {
    "carrier": "USPS",
    "requesterTrackingCode": "9400100000000000",
    "ownerTrackingCode": ""
  },
  "agreementConfirmed": {
    "requesterConfirmed": true,
    "ownerConfirmed": false,
    "confirmedAt": null
  },
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

---

## 9. Key Performance Indicators (KPIs)

| KPI Metric | Baseline Target (Phase 1) | Calculation |
| :--- | :--- | :--- |
| **Garment Listings** | $> 100$ listings | $\sum \text{Listings in Catalog}$ |
| **Completed Swaps** | $> 25$ swaps | $\text{Count}(\text{SwapRequest.status} == \text{'completed'})$ |
| **Swap Success Rate** | $> 60\%$ | $\frac{\text{Completed Swaps}}{\text{Total Proposals Initiated}} \times 100$ |
| **Textile Diverted** | $> 50\text{ kg}$ | $\text{Completed Swaps} \times 1.2\text{ kg}$ |
| **CO2 Avoided** | $> 600\text{ kg}$ | $\text{Completed Swaps} \times 15.0\text{ kg}$ |

---

## 10. Future Roadmap (Phase 2 & 3)

* **Phase 2 (Courier Partnerships & Escrow Token Balancing):**
  * Integrated courier shipping API (EasyPost / ShipStation) for one-click printable shipping labels.
  * "Swap Coins" barter token wallet for settling minor value imbalances between garments.
* **Phase 3 (AI Flaw Analysis & Mobile Native):**
  * Computer-vision AI model to inspect uploaded garment photos for tears, stains, and authenticity verification.
  * Native React Native mobile app with push notifications and Bluetooth proximity swap beacons.
