# InfoHub — ByteXL Assignment

Monorepo with two folders: `server` (Express API) and `client` (Vite + React frontend).

## What I included
- Full server (server/server.js) with endpoints: `/api/weather`, `/api/currency`, `/api/quote`.
- Client app (client/) built with Vite + React. Components fetch the server APIs.
- `.env.example` in server showing `OPENWEATHER_KEY` usage. If no API key is provided, weather returns mocked data.

## Run locally

1. Server

```bash
cd server
npm install
# copy .env.example to .env and add OPENWEATHER_KEY if you have one
# for dev you can run:
npm run dev
```

2. Client

```bash
cd ../client
npm install
npm run dev
```

Open the Vite dev URL (usually http://localhost:5173). The client expects the API at http://localhost:4000 (server runs on 4000).

## Notes
- Currency conversion uses https://api.exchangerate.host/ (no API key required).
- Weather uses OpenWeather (requires key) with a mock fallback when key is missing.
- All API responses follow the shape: `{ ok: boolean, data: ... }` on success or `{ ok: false, error: 'message' }` on failure.

## Deploy
- Push to GitHub and use Vercel (or Render). Deploy server as a Node app or serverless functions and client as a static site.

Enjoy — unzip and run. If you want, I can also produce a short demo script and an MP4 recording template.
