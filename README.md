# Typing Duel

A real-time typing battle game with two modes: 1v1 Networked Multiplayer and Single-Player vs. Bot.
Built with the MERN stack (MongoDB, Express, React, Node.js) + Socket.io + Tailwind CSS.

## Features
- **Authentication:** Secure login, registration, and token-based password reset using JWT in HTTP-only cookies.
- **RBAC:** Admin dashboard to suspend users and manage roles.
- **Game Modes:** 
  - **Multiplayer:** Play against another human online (Socket.io).
  - **Single Player:** Practice against a bot with simulated typing speed.
- **Session Expiration:** Automatically logs out users after 15 minutes of inactivity.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS v4, React Router
- Backend: Node.js, Express, Socket.io, Mongoose, bcrypt, jsonwebtoken

## Setup & Running Locally

### 1. Backend Setup
1. `cd backend`
2. Create a `.env` file with:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/typing_duel
   JWT_SECRET=super_secret_jwt_key
   NODE_ENV=development
   ```
3. `npm install`
4. `npm run dev` (or `node index.js`)

### 2. Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev`

### 3. Play
Visit `http://localhost:5173` in your browser. Create an account, test the single-player mode, or log in on two different browsers to test multiplayer.

## Notes
- To access the Admin dashboard, you need an Admin account. You can create a regular user, then manually update the role to 'Admin' in MongoDB for testing, or write a script to bootstrap an admin.
