# Shrink URL (`shorturl-ui`)

Next.js frontend for the [shorturl](https://github.com/davinash97/shorturl) Spring Boot backend.

## Features

- **URL shortener (`/`)** — Shorten HTTP/HTTPS links while signed in, open the result, and copy to clipboard
- **Sign up (`/signup`)** — Creates auth credentials (`POST /api/v1/auth`), logs in (`POST /api/v1/auth/login`), and creates the user profile (`POST /api/v1/user`)
- **Log in (`/login`)** — Stores the JWT in `localStorage` via `AuthProvider` (ignores expired tokens and syncs across tabs)
- **Profile (`/profile`)** — View, create, update, or delete your profile with password confirmation; deleting clears the session and redirects to `/`
- **Static pages** — `/about` and `/contact`

## Getting Started

### Prerequisites

- Node.js 20+
- Running [`shorturl`](https://github.com/davinash97/shorturl) backend (default `http://localhost:8080`)

### Install & Run

```bash
npm install
npm run dev
```

The dev server starts on `http://localhost:6690`.

### Environment Variables (Optional)

Copy `.env.example` to `.env.local` if your backend runs on a different host or port:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `BACKEND_URL` | `http://localhost:8080` | Target used by the Next.js `/api/v1/:path*` rewrite proxy |
| `NEXT_PUBLIC_API_URL` | *(empty — uses rewrite proxy)* | Set to call the backend directly from the browser instead of proxying |
| `NEXT_PUBLIC_SHORT_URL_BASE` | `http://localhost:8080` | Base URL used to build clickable shortened links (`<base>/<token>`) |

> **CORS note:** Next.js rewrites forward the browser's `Origin` header to the backend. The `shorturl` backend allows `http://localhost:3000` and `http://localhost:6690` by default via `cors.allowed-origins` (`CORS_ALLOWED_ORIGINS`).

## Scripts

```bash
npm run dev     # Start Next.js dev server on port 6690
npm run lint    # Run ESLint
npm run build   # Build production bundle
npm start       # Serve production build
```

## Project Structure

```text
app/
├─ about/              # About page
├─ component/button/   # Reusable Button component
├─ contact/            # Contact page
├─ context/            # AuthProvider (JWT session state via useSyncExternalStore)
├─ footer/             # Footer component
├─ header/             # Header with navigation and auth actions
├─ lib/api.ts          # Typed API client matching backend ApiResponse/ErrorResponse
├─ login/              # Login page
├─ profile/            # Profile management page
├─ signup/             # Registration + profile setup page
├─ globals.css         # Tailwind CSS v4 & theme variables
├─ layout.tsx          # Root layout wrapped in AuthProvider
└─ page.tsx            # Homepage URL shortener
```

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript 5
- Tailwind CSS 4
