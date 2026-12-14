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
happens, update both the rewrite `destination` and the exact host in the CSP `connect-src`
inside `vercel.json`, then push again. A stale hostname can be claimed by someone else, so treat
this as an availability and credential-safety issue, not just a broken link.

For a stable production deployment, use a named Cloudflare tunnel or attach a domain to the
EC2 API and point the rewrite at that HTTPS hostname.

## Environment

Copy `.env.example` to `.env` only if you need overrides.

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Optional absolute API origin. Leave empty for `/api` + rewrite. |
| `VITE_API_PROXY_TARGET` | Dev-server proxy target for `/api`. Defaults to `http://localhost:8080`. |
| `VITE_RECAPTCHA_SITE_KEY` | reCAPTCHA v2 site key. Required for production sign-in. |
| `VITE_DEMO_MODE` | Set to `true` to show the demo login and on-screen email codes. Off by default in production. |

`VITE_*` values are embedded in the client bundle at build time — never put a secret here.
The reCAPTCHA **secret** belongs on the Spring backend, which must verify every token.

## Security notes

- The frontend never trusts local state for authorisation; every protected action calls the
  Spring API, which checks the JWT cookie and the resource owner.
- Return paths (`?next=`) are restricted to same-origin paths, API URLs are scheme-checked before
  they reach an `href`, and map markers are built as DOM nodes instead of raw HTML.
- CSP no longer allows inline scripts; the theme bootstrap lives in `public/theme.js`.
- reCAPTCHA is only useful if the backend verifies the token with Google. The sign-in UI sends the
  token on both login and registration, but server-side enforcement is required.
- Demo mode is opt-in. Its credentials and the on-screen email code are public by design, so never
  enable demo mode against real user data.
- No payment data is collected.
- Report and verification forms validate and rate-limit on the backend.
- Admin routes are guarded; the public UI does not expose admin actions.

## Demo

Demo sign-in is hidden unless `VITE_DEMO_MODE=true` or the app is running locally. The demo account
is seeded by the backend; treat it as public and never attach real personal data to it.

<!-- deploy check -->
