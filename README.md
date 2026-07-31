# Live CRM Notification System

A full-stack CRM application featuring live real-time notifications, a background reminder process, and a sleek modern UI with glassmorphism aesthetics.

## Features

- **Companies & Contacts Management**: Full CRUD capabilities for CRM entities.
- **Role-based Assignments**: Admins can assign companies or contacts to specific users with custom roles.
- **Real-Time Notifications**: Instant live WebSocket notifications via Socket.io directly to the assigned user without page reloads.
- **Background Process**: A Node Cron job runs every minute to find recent assignments that need follow-up and automatically dispatches a reminder notification.
- **Premium UI**: Built with React and Vanilla CSS using sleek glassmorphism effects, dynamic hover states, and smooth micro-animations.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, React Router, Socket.io-client, Lucide Icons.
- **Backend**: Node.js, Express.js, TypeScript, Socket.io, Node-Cron.
- **Database**: SQLite (Zero-config local setup) via Prisma ORM.

## Project Structure

```
CRM/
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── index.ts (Entry point & Socket/Cron setup)
│   ├── prisma/
│   │   ├── schema.prisma (Data Models)
│   │   └── seed.ts (Initial Data)
│   ├── package.json
│   └── dev.db (SQLite Database generated via Prisma)
└── frontend/
    ├── src/
    │   ├── components/ (DashboardLayout)
    │   ├── context/ (Auth & Socket contexts)
    │   ├── pages/ (Login, Companies, Contacts, Assignments)
    │   ├── App.tsx
    │   └── index.css (Global premium styles)
    └── package.json
```

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```
The backend will start on `http://localhost:3000`.

### 2. Frontend Setup

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

## Environment Variables
*(Already included in the source for easy local setup, but listed here for reference)*
- **Backend (`backend/.env`)**:
  - `DATABASE_URL="file:./dev.db"`
  - `PORT=3000`
  - `JWT_SECRET="supersecret_crm_key_for_testing"`

## How to Test the Full Flow

1. Open the frontend (`http://localhost:5173`) in two different browser windows/profiles.
2. **Window 1 (Admin)**: Login as `admin@crm.com` (password: `admin123`).
3. **Window 2 (User)**: Login as `user@crm.com` (password: `user123`).
4. In the Admin window, go to **Assignments**.
5. Click **+ Assign Role**, select "Normal User", choose a Company (e.g., Acme Corp), and set the role to "Account Owner". Click Assign.
6. Observe **Window 2 (User)**: The bell icon will instantly update with an unread badge, and a real-time notification will appear in the dropdown.
7. Click the notification bell and mark the notification as read.
8. Wait ~1-2 minutes. The backend cron job will detect the assignment and automatically emit a "Follow-up Reminder" live to Window 2.

## API Documentation

- `POST /api/auth/login` - Authenticate user.
- `POST /api/auth/register` - Create new user.
- `GET/POST/PUT/DELETE /api/companies` - Manage Companies.
- `GET/POST/PUT/DELETE /api/contacts` - Manage Contacts.
- `GET /api/users` - Fetch users for admin dropdown.
- `GET /api/assignments` - Fetch assignments.
- `POST /api/assignments` - Create an assignment and emit notification.
- `GET /api/notifications` - Get current user's notifications.
- `PATCH /api/notifications/:id/read` - Mark notification as read.

## Assumptions Made

- **Database**: Chosen SQLite for effortless local setup by the reviewer without needing to install PostgreSQL/Docker.
- **Design Rules**: Followed the prompt's instruction to avoid TailwindCSS unless requested, so all styling is done via plain CSS in `index.css` utilizing modern properties (backdrop-filter) for rich aesthetics.
- **Background Job**: Used `node-cron` inside the Express process to avoid requiring a separate Redis instance for BullMQ, maximizing ease-of-testing.
