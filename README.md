# Trufynd — Frontend

React 18 + TypeScript + Vite + Tailwind frontend for **Trufynd**, the listing trust layer for
Zameen, PakWheels and OLX.

**Backend:** https://github.com/hammadqazi1027/trufynd-backend  
**Production:** deployed on Vercel; `/api` is rewritten to the Spring Boot API.

## What is in this repo

- Home, search, listing trust report, watchlist, alerts, Gmail verification, reports
- **Agent Trufynd** full-page conversational search (`/assistant`) with chat history
- Floating **Ask Trufynd** chat box
- Natural-language + voice search, filters, map, similar listings
- Dark mode, command palette (`⌘K` / `/`), scroll progress, back-to-top, cookie banner
- Referral & affiliate pages, onboarding preferences, report table, bulk watchlist actions
- Skeleton loaders, empty states, optimistic saves, confirmations, error boundary
- Mobile SaaS layout and accessible words + colours for trust bands
- Google reCAPTCHA support on the registration form (demo checkbox fallback)

## Run locally

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:5173` and proxies `/api` to the Spring Boot API at
`http://localhost:8080`. Start the backend first:

```bash
git clone https://github.com/hammadqazi1027/trufynd-backend.git
cd trufynd-backend
./run-local.sh
```

### Frontend-only setup (live API)

If you only need to work on the UI, proxy the dev server to the live API instead of running Spring locally:

```bash
cp .env.example .env.local
```

Then set:

```env
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=https://trufynd.me
VITE_RECAPTCHA_SITE_KEY=
```

Run `npm run dev` and keep the dev server on **port 5173**. The backend allows
`http://localhost:5173` for CORS. Sign in with the demo account below.

This uses the production API, so avoid creating test data you do not want on production.

## Build

```bash
npm run build
```

## Deploy to Vercel

The project is linked to `trufynd-frontend`. Push to `main`, or deploy manually:

```bash
npx vercel --prod
```

`vercel.json` does two important things:

1. Rewrites `/api/:path*` to the Spring Boot API through a Cloudflare quick tunnel.
2. Adds security headers (CSP, HSTS, frame denial, permissions policy).

### Important — tunnel URL

A Cloudflare **quick tunnel** URL changes if the tunnel process on EC2 restarts. When that
happens, update the `destination` in `vercel.json` to the new
`https://*.trycloudflare.com` URL and push again.

For a stable production deployment, use a named Cloudflare tunnel or attach a domain to the
EC2 API and point the rewrite at that HTTPS hostname.

## Environment

Copy `.env.example` to `.env` only if you need overrides.

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Optional absolute API origin. Leave empty for `/api` + rewrite. |
| `VITE_RECAPTCHA_SITE_KEY` | Optional reCAPTCHA v2 site key. |

## Security notes

- The frontend never trusts local state for authorisation; every protected action calls the
  Spring API, which checks the JWT cookie and the resource owner.
- No payment data is collected.
- Report and verification forms validate and rate-limit on the backend.
- Admin routes are guarded; the public UI does not expose admin actions.

## Demo

```
demo@trufynd.pk
Trufynd@123
```

<!-- deploy check -->
