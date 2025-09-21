# PulsePost — Mini SaaS MVP
Create high-performing social posts in minutes: best times to post, AI captions, and smart hashtags.

## What’s inside
- `/api/server.js`: Express API (runs on Render/railway/VPS)
- `/api/logic/analyze.js`: Core logic (no third‑party APIs required)
- `/web/index.html`: Polished landing page + app UI (static, served by Express)

## Quick start (local)
1) Install Node 18+
2) `cd PulsePost-MVP`
3) `npm install`
4) Copy `.env.example` to `.env` and fill STRIPE keys if you want checkout. (Optional; the app runs without Stripe.)
5) `npm run start`
6) Open http://localhost:8080

## Deploy (free-ish)
- **Render**: Create a new Web Service → Connect repo → Build command: `npm install` → Start command: `npm run start` → Add Environment variables from `.env`.
- **Railway / Fly.io / VPS**: Any Node host works—just run `npm start`.

## Pricing paths
- Start free, gate “Pro” (advanced captions/longer hashtag sets) behind Stripe Checkout at `/api/checkout/create`.
- Suggested pricing: SAR 29/mo Starter, SAR 79/mo Pro.

## Roadmap ideas
- Save projects with user auth (Supabase)
- Arabic/English tone styles
- TikTok/IG post templates (Canva links)
- Auto-posting once you add official APIs

## Legal note
You are responsible for compliance with TikTok/Instagram terms. This MVP does not scrape; it relies on user-provided data + heuristics.
