# Portfolio Contact Server

Lightweight Express + TypeScript backend for Niranjan Shanbhag's portfolio contact form, sending emails through [Resend](https://resend.com).

## Architecture & Performance Notes

- **JSON body limit**: Capped at `10kb` with no file upload handling.
- **Stateless**: Sends one email per valid request via Resend, with no database.
- **Abuse protection**: Includes `helmet`, strict origin CORS allowlist (`CLIENT_ORIGIN` plus `VERCEL_URL` / `VERCEL_PROJECT_PRODUCTION_URL`), Zod validation, a hidden honeypot (`website`), and rate limiting (`5` requests per `15` minutes per IP on `/api/contact` — note that in-memory rate limits reset across serverless cold starts on Vercel).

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

## Deploying on Vercel (Unified with Frontend)

The root Vercel entry point [../api/index.ts](../api/index.ts) wraps `createApp()` from `server/src/app.ts` and [../vercel.json](../vercel.json) routes `/api/*` requests directly to it.

Set these environment variables in your Vercel project dashboard:
- `RESEND_API_KEY`
- `RESEND_FROM` (`onboarding@resend.dev` or a verified domain sender)
- `CONTACT_TO_EMAIL` (`nshanbhag345@gmail.com`)
- `CLIENT_ORIGIN` (optional; comma-separated production origins with no trailing slash)

## Deploying Separately on Render (Optional Alternative)

If you ever host the backend separately on Render:
- **Root Directory**: `server`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start` (`node dist/index.js`)
- **Health Check Path**: `/api/health`
- **Env Vars**: `PORT`, `CLIENT_ORIGIN`, `RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_TO_EMAIL`
