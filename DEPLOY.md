# Full-Stack Deployment Guide (Vercel)

Both the Vite React frontend and the Express backend (`/api/health`, `/api/contact`) deploy together in a **single Vercel project** via [api/index.ts](./api/index.ts) and [vercel.json](./vercel.json).

## 1. Vercel Project Setup

1. Push the repository to GitHub (excluding `node_modules/`, `dist/`, and `.env`, which are already in `.gitignore`).
2. Import the repository in [Vercel](https://vercel.com).
3. Leave **Root Directory** as `./` (repository root).
4. Confirm the build settings (Vite preset):
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. `vercel.json` routes `/api/(.*)` to the Express serverless function in `api/index.ts` and rewrites all other paths to `/index.html`.

## 2. Environment Variables (Vercel Dashboard)

In Vercel **Project Settings → Environment Variables**, set:

- `RESEND_API_KEY` — Your Resend API key.
- `RESEND_FROM` — Verified sender email (e.g. `onboarding@resend.dev` for testing or your verified domain sender).
- `CONTACT_TO_EMAIL` — Destination inbox (`nshanbhag345@gmail.com`).
- `CLIENT_ORIGIN` *(optional)* — Comma-separated allowed origins (no trailing slash), e.g. `https://your-domain.com`. Vercel preview and production URLs (`VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`) are also automatically allowed.
- `VITE_API_URL` *(optional)* — Leave **unset** when frontend and backend are deployed in the same Vercel project so the contact form posts to same-origin `/api/contact`.

Redeploy after adding or updating environment variables.

## 3. Custom Domain Setup

1. Go to Vercel **Project Settings → Domains** and add your domain.
2. Configure the DNS records (`A` / `CNAME`) shown by Vercel and wait for SSL provisioning.
3. Set `CLIENT_ORIGIN` to your live domain (no trailing slash) and redeploy.

## 4. Update SEO & Social URLs Once Live

Replace the placeholder `https://your-domain.com` URL and placeholder OG image before sharing publicly:

1. `index.html`: update `<link rel="canonical">`, `<meta property="og:url">`, and `"url"` inside the JSON-LD `<script type="application/ld+json">` block.
2. `public/robots.txt`: update the `Sitemap:` URL.
3. `public/sitemap.xml`: update the `<loc>` URL.
4. `public/og-image.jpg`: replace the placeholder `1200x630` image with your final social card image.
