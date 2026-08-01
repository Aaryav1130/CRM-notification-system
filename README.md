# 🏢 Live CRM Notification System

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://typescriptlang.org)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express)](https://expressjs.com)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.0-010101?logo=socketdotio)](https://socket.io/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)

> A full-stack, production-ready Customer Relationship Management (CRM) application featuring **real-time WebSocket notifications**, automated background reminders, and a sleek, premium UI. Built to demonstrate clean architecture, relational database modeling, and real-time event-driven design.

## 📋 Table of Contents

- [Key Features](#-key-features)
- [Tech Stack](#️-tech-stack)
- [Architecture](#️-architecture)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [How to Test the Full Flow](#-how-to-test-the-full-flow)
- [Design Decisions](#-design-decisions)

---

## ✨ Key Features

| Feature | Details |
|---|---|
| ⚡ **Real-Time Notifications** | Instant, zero-refresh alerts delivered via **Socket.io** directly to specific users when they are assigned a role. |
| 🔄 **Background Automation** | A **Node-Cron** worker continuously polls the database to detect recent assignments and automatically dispatches follow-up reminders. |
| 🛡️ **Role-Based Access** | Secure JWT authentication with strict authorization logic (e.g., only `ADMIN` users can create role assignments). |
| 🗄️ **Relational Modeling** | Clean, normalized database schema managed entirely via **Prisma ORM**, ensuring data integrity across Users, Companies, and Contacts. |
| 🎨 **Premium UI/UX** | A highly responsive frontend featuring a custom **Glassmorphism** aesthetic, smooth micro-animations, and modern typography. |

---

## 🛠️ Tech Stack

**Backend**
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) — Robust REST API architecture
- [Socket.io](https://socket.io/) — Bidirectional real-time event handling
- [Prisma ORM](https://www.prisma.io/) — Type-safe database querying and schema migrations
- [SQLite](https://www.sqlite.org/index.html) — Lightweight, zero-config relational database (easily swappable to PostgreSQL)
- [Node-Cron](https://www.npmjs.com/package/node-cron) — Scheduled background task execution
- [JWT](https://jwt.io/) — Password hashing and stateless authentication

**Frontend**
- [React](https://react.dev/) + [TypeScript](https://typescriptlang.org/) + [Vite](https://vitejs.dev/) — Lightning-fast development environment
- [React Router](https://reactrouter.com/) — Protected, client-side routing
- **Vanilla CSS** — Custom-built premium design system utilizing modern CSS features (Backdrop filters, CSS variables)
- [Lucide React](https://lucide.dev/) — Clean, consistent iconography

---

## 🏗️ Architecture

```text
                        ┌───────────────────────┐
                        │    Admin User (UI)    │
                        └──────────┬────────────┘
                                   │ 1. Assigns Role
                                   ▼
              ╔════════════════════════════════════════╗
              ║           NODE.JS BACKEND              ║
              ║                                        ║
              ║  ┌──────────────────────────────────┐  ║
              ║  │       Express REST API           │  ║
              ║  │  (Validates & processes request) │  ║
              ║  └────────────────┬─────────────────┘  ║
              ║                   │ 2. Saves Data      ║
              ║                   ▼                    ║
              ║  ┌──────────────────────────────────┐  ║
              ║  │            Prisma ORM            │  ║
              ║  │  (Creates Assignment & Notif.)   │  ║
              ║  └────────────────┬─────────────────┘  ║
              ║                   │ 3. Triggers Event  ║
              ║                   ▼                    ║
              ║  ┌──────────────────────────────────┐  ║
              ║  │             Socket.io            │  ║
              ║  │ (Locates assigned user's room)   │  ║
              ║  └────────────────┬─────────────────┘  ║
              ╚═══════════════════╪════════════════════╝
                                  │ 
                                  │ 4. Emits 'new_notification'
                                  ▼
                        ┌───────────────────────┐
                        │   Assigned User (UI)  │
                        │ (Bell icon updates!)  │
                        └───────────────────────┘
```
**Why this architecture stands out:**
- **Targeted WebSockets:** Notifications are never broadcast to the whole server. The backend leverages Socket.io "rooms" to guarantee that only the specific user targeted by the assignment receives the payload.
- **Monorepo Design:** Keeps frontend and backend closely aligned, simplifying full-stack development and testing.
- **Zero-Config Database:** Uses SQLite to ensure any recruiter or developer can clone and run the project locally in seconds without needing to install Docker or PostgreSQL.
---
## 📁 Project Structure
```text
CRM/
│
├── backend/                          # Node.js + Express Backend
│   ├── src/
│   │   ├── middleware/               # JWT & Role validation
│   │   ├── routes/                   # Modular REST endpoints (auth, companies, etc.)
│   │   └── index.ts                  # App entry, Socket.io setup, Cron job init
│   │
│   ├── prisma/
│   │   ├── schema.prisma             # Database models and relations
│   │   └── seed.ts                   # Generates dummy data on startup
│   │
│   ├── package.json
│   └── dev.db                        # Auto-generated SQLite Database
│
└── frontend/                         # React + Vite Frontend
    ├── src/
    │   ├── components/               # Reusable UI (DashboardLayout)
    │   ├── context/                  # Global State (AuthContext, SocketContext)
    │   ├── pages/                    # Views (Login, Companies, Assignments)
    │   ├── App.tsx                   # Route definitions
    │   └── index.css                 # Global glassmorphism design system
    │
    └── package.json
```
---
## ⚡ Quick Start
### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
### 1. Backend Setup
Open a terminal and run the following:
```bash
cd backend
# Install dependencies
npm install
# Generate Prisma client and initialize SQLite database
npx prisma generate
npx prisma migrate dev --name init
# Seed the database with initial users and companies
npm run seed
# Start the backend server
npm run dev
```
*The backend API will run on `http://localhost:3000`.*
### 2. Frontend Setup
Open a **new** terminal window (keep the backend running):
```bash
cd frontend
# Install dependencies
npm install
# Start the React development server
npm run dev
```
*The frontend will run on `http://localhost:5173`.*
---
## 🧪 How to Test the Full Flow
To truly experience the real-time capabilities of this CRM, you should simulate two different users interacting simultaneously.
1. **Set up the Admin Window:**
   - Open your browser to `http://localhost:5173`
   - Log in with the seeded Admin credentials:
     - **Email:** `admin@crm.com`
     - **Password:** `admin123`
2. **Set up the Target User Window:**
   - Open a **New Incognito / Private Window** in your browser.
   - Go to `http://localhost:5173`
   - Log in with the seeded User credentials:
     - **Email:** `user@crm.com`
     - **Password:** `user123`
   - *Keep this window visible on the side of your screen.*
3. **Trigger a Live Event:**
   - In the **Admin Window**, navigate to the **Assignments** tab.
   - Click **+ Assign Role**.
   - Select "Normal User", pick a Company, type a role (e.g., "Account Executive"), and click **Assign**.
   - **Watch the User Window:** Instantly, without refreshing, the notification bell will light up with a red badge. Click it to read the live notification!
4. **Observe Background Automation:**
   - Leave the User Window open and wait **1 to 2 minutes**.
   - The backend `node-cron` worker automatically sweeps the database every 60 seconds. It will detect your recent assignment and automatically push a "Follow-up Reminder" live to the User Window.
---
## 🎯 Design Decisions & Trade-offs
- **Why SQLite over PostgreSQL?**
  SQLite was chosen strictly to improve the Developer Experience (DX) for reviewers. It eliminates the need for Docker containers or manual database provisioning, allowing the project to run out-of-the-box. Prisma makes it trivial to swap to PostgreSQL for production.
- **Why Node-Cron over a Redis Queue (BullMQ)?**
  To maintain a zero-dependency local setup, the background worker is executed within the main Node process using `node-cron`. While a separate worker process paired with a Redis queue is superior for massive scale, this approach demonstrates an understanding of scheduled jobs while keeping the project easily testable.
- **Why Vanilla CSS instead of Tailwind?**
  To demonstrate a deep understanding of CSS fundamentals. The UI utilizes advanced CSS variables, `backdrop-filter` for glassmorphism, and custom keyframe animations, proving frontend capability beyond utility frameworks.
