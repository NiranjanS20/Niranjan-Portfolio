# Portfolio Contact Server

Lightweight Express + TypeScript backend for Niranjan Shanbhag's portfolio contact form, sending emails through [Resend](https://resend.com).

## Architecture & Performance Notes

- **JSON body limit**: Capped at `10kb` with no file upload handling.
- **Stateless**: Sends one email per valid request via Resend, with no database.
- **Abuse protection**: Includes `helmet`, strict `CLIENT_ORIGIN` CORS allowlist, Zod validation, a hidden honeypot (`website`), and rate limiting (`5` requests per `15` minutes per IP on `/api/contact`).

## Local Setup

1. Install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in `RESEND_API_KEY`, `RESEND_FROM`, and `CONTACT_TO_EMAIL`.
3. Start in watch mode:
   ```bash
   npm run dev
   ```
   The server runs at `http://localhost:4000` (`GET /api/health`, `POST /api/contact`).

## Deploying on Render

1. Create a new **Web Service** pointing to the `server` root directory.
2. Configure commands:
   - **Build Command**: `npm install && npm run build` (or `npm run build`)
   - **Start Command**: `npm start` (runs `node dist/index.js`)
   - **Health Check Path**: `/api/health` (`GET /api/health` returns `200 { "ok": true }`)
3. Set environment variables in the Render dashboard:
   - `PORT` (Render sets this automatically; `4000` fallback locally)
   - `CLIENT_ORIGIN` (comma-separated deployed Vercel frontend URLs, **no trailing slash**, e.g. `https://your-domain.com`)
   - `RESEND_API_KEY`
   - `RESEND_FROM` (e.g. `onboarding@resend.dev` or a verified domain sender)
   - `CONTACT_TO_EMAIL` (`nshanbhag345@gmail.com`)

> **Cold start note:** Render's free tier spins down idle services, so the first contact submission after an idle period can take **30 to 60 seconds** while the container wakes up. If fast first-response latency matters, use a paid always-on Render instance or deploy to Railway.
