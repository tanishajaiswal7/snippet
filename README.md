# Snippet Master

Snippet Master is a full-stack code snippet sharing platform with a Next.js client and an Express/MongoDB backend. It supports public and private snippets, user accounts, tag management, likes, leaderboards, and account recovery flows like email verification and password reset.

## What It Does

- Browse public snippets with pagination, search, and tag filtering.
- Create, edit, delete, and publish personal snippets after logging in.
- Like and save snippets to a favorites-style view.
- Manage tags for organizing snippets.
- Register, log in, verify email, recover passwords, and update profiles.
- View public leaderboard and popular snippets pages.

## Tech Stack

- Frontend: Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion
- Backend: Express, MongoDB, Mongoose, JWT, Cookie-based auth, Nodemailer
- UI helpers: react-hot-toast, nextjs-toploader, lucide-react, embla-carousel-react

## Repository Structure

- `snippetmaster/client`: Next.js application
- `snippetmaster/backend`: Express API server

## Client App

The client uses the App Router and a shared layout with global providers for user state, content state, modals, and toast notifications.

### Main Pages

- Home feed of public snippets
- Login and register pages
- Forgot password and reset password flows
- Email verification flow
- Snippet listing and snippet detail pages
- Favorites, popular, and leaderboard pages
- Profile and profile update pages
- Help, privacy, and terms pages

### Scripts

From `snippetmaster/client`:

- `npm run dev` - start the dev server
- `npm run build` - build for production
- `npm run start` - run the production build
- `npm run lint` - run linting

## Backend API

The backend exposes routes under `/api/v1` and connects dynamically to route modules in `src/routes`.

### Core API Areas

- Auth and user management
  - register, login, logout
  - current user lookup and profile update
  - login status check
  - email verification
  - forgot password, reset password, change password
- Snippets
  - create, update, delete
  - public snippet listing with pagination, search, and tags
  - user-owned snippets and liked snippets
  - snippet detail by id
  - like and unlike behavior
  - leaderboard and popular snippet endpoints
- Tags
  - create, list, delete, and bulk add tags

### Scripts

From `snippetmaster/backend`:

- `npm start` - start the server with nodemon

## Environment Variables

Configure these values in `snippetmaster/backend/.env` before starting the server:

- `PORT`
- `NODE_ENV`
- `CLIENT_URL`
- `MONGO_URI`
- `JWT_SECRET`
- `USER_EMAIL`
- `EMAIL_PASS`

## Setup

### 1. Install dependencies

```bash
cd snippetmaster/backend
npm install

cd ../client
npm install
```

### 2. Start the backend

```bash
cd snippetmaster/backend
npm start
```

### 3. Start the frontend

```bash
cd snippetmaster/client
npm run dev
```

### 4. Open the app

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000` by default

## Notes

- The backend uses cookie-based JWT auth and CORS configured to allow the client origin.
- Email verification and password reset depend on a working SMTP account.
- Public snippet listing is paginated in batches of 10 by default.
