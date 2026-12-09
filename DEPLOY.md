# Frontend Deployment Guide (Vercel)

## 1. Vercel Project Setup

1. Import this repository in [Vercel](https://vercel.com).
2. Leave the **Root Directory** as `./` (the repository root).
3. Confirm the framework preset is **Vite**:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. `vercel.json` is included so all routes rewrite cleanly to `/index.html`.

## 2. Environment Variable

In Vercel **Project Settings → Environment Variables**, add:

- `VITE_API_URL` = your deployed Render backend URL (for example, `https://portfolio-contact-api.onrender.com`, with **no trailing slash**).

Redeploy after adding or changing `VITE_API_URL` so Vite embeds it at build time.

## 3. Custom Domain Setup

1. Go to Vercel **Project Settings → Domains** and add your domain (e.g. `niranjanshanbhag.dev`).
2. Add the DNS records (`A` / `CNAME`) shown by Vercel at your registrar and wait for SSL provisioning.
3. Update `CLIENT_ORIGIN` in the backend Render environment variables to match your live origin (no trailing slash).

## 4. Update SEO & Social URLs Once Live

Replace the placeholder `https://your-domain.com` URL and placeholder OG image before sharing publicly:

1. `index.html`: update `<link rel="canonical">`, `<meta property="og:url">`, and the `"url"` field in the JSON-LD `<script type="application/ld+json">` block.
2. `public/robots.txt`: update the `Sitemap:` URL.
3. `public/sitemap.xml`: update the `<loc>` URL.
4. `public/og-image.jpg`: replace the placeholder `1200x630` image with your final social card image.
