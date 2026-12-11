# Game Shop Full-Stack

[![CI](https://github.com/AbokashefMohamed/game-shop-fullstack/actions/workflows/ci.yml/badge.svg)](https://github.com/AbokashefMohamed/game-shop-fullstack/actions/workflows/ci.yml)

A web shop where users can buy and rent games. It has a store, an admin dashboard and an API.

## Features
- Register and log in with JWT. There are user and admin roles.
- Browse games and search them. Filter by genre and platform (game data comes from the RAWG API).
- Shopping cart and checkout for buying and renting.
- Profile page where the user can change name, password and profile picture.
- A small chatbot that answers shop questions.
- Admin dashboard to manage games, orders, users and messages.

## Tech stack
- Backend: Node.js, Express 5, MongoDB with Mongoose, JWT, Multer, Google Cloud Storage
- Client and admin: React 19, TypeScript, Vite, Redux Toolkit, Chakra UI, React Router
- Tests: Jest and Supertest (backend), Vitest (client)
- CI: GitHub Actions

## Screenshots
Add screenshots to `docs/screenshots/` and link them here.

<!-- ![Store](docs/screenshots/store.png) -->

## Setup and run
You need Node.js 20 or newer, a MongoDB database and a RAWG API key. A Google Cloud Storage bucket is only needed for profile pictures.

```bash
# Backend
cd backend
cp .env.example .env     # fill in the values
npm install
npm run seed             # optional: admin@example.com / Admin123! and some games
npm run dev              # http://localhost:5000

# Client (new terminal)
cd client
cp .env.example .env
npm install
npm run dev

# Admin dashboard (new terminal)
cd admin
cp .env.example .env
npm install
npm run dev
```

## Run the tests
```bash
cd backend && npm test     # Jest and Supertest
cd client && npm test      # Vitest
```
To check the builds, run `npm run build` in `client/` and `admin/`.

## Project structure
```
backend/   Express API (routes, controllers, models, middlewares, scripts/seed.js)
client/    React store
admin/     React admin dashboard
docs/      Screenshots
```

## What I learned
- How to build a REST API with login and roles in Express.
- How to use Redux Toolkit and TypeScript in a bigger React app.
- How to upload files to cloud storage and keep secrets in environment variables.
- How to split one project into three apps (API, store, admin).

## Known limitations
- `backend/app.js` connects to MongoDB and starts the server when it is imported. The tests therefore check the middlewares and helper functions, not the whole app.
- Some UI text is in Swedish.

---
Built in 2025.

Licensed under the [MIT License](LICENSE).
