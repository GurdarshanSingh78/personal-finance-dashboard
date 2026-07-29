# Ledger

A personal finance dashboard that connects to your bank, pulls in your transactions automatically, and shows you where your money actually goes — by category, by month, in one place.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![Plaid](https://img.shields.io/badge/Plaid-Sandbox-00D2AA?logo=plaid)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38BDF8?logo=tailwindcss)

**Live demo:** [_live link](https://personal-finance-dashboard-alpha-ebon.vercel.app/dashboard)

---

## What it does

- Sign in with Google
- Connect a bank account through Plaid Link
- Transactions sync automatically and get categorized (groceries, rent, transport, etc.)
- A category breakdown shows where your money went this month, ranked by amount
- A six-month trend chart shows whether your spending is climbing or easing
- Pick any of the last 12 months from a dropdown to look back
- Bank access tokens are encrypted at rest (AES-256-GCM) before they ever touch the database

## Why I built it this way

Most finance-tracker tutorials store a Plaid access token in plaintext and call it done. That token is effectively a key to someone's bank account, so this project treats it like one: every token is encrypted before it's written to Postgres and only decrypted in-memory, per-request, when it's actually needed to call Plaid.

The other deliberate choice was the interface. Rather than another dark dashboard with a purple accent button, the design is built around what the product actually replaces — a paper bank statement. Numbers are set in a monospace face with tabular figures so they line up like a ledger; category spend is shown as a ranked list with proportional bars instead of a generic donut chart; and headings use a serif italic, closer to a letterhead than a SaaS landing page.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Auth | NextAuth.js (Google OAuth) |
| Database | PostgreSQL, hosted on Neon |
| ORM | Prisma |
| Bank connectivity | Plaid (Link, Item, Transactions Sync) |
| Charts | Recharts + custom SVG/CSS components |
| Styling | Tailwind CSS |
| Fonts | Fraunces, IBM Plex Sans, IBM Plex Mono |
| Token security | AES-256-GCM encryption (Node `crypto`) |

## How it works

```
User signs in with Google
        │
        ▼
NextAuth creates/updates a User row in Postgres
        │
        ▼
User clicks "Connect a bank" → Plaid Link opens
        │
        ▼
Plaid returns a public_token → exchanged server-side for an access_token
        │
        ▼
access_token is encrypted (AES-256-GCM) and stored in PlaidItem
        │
        ▼
"Sync" calls Plaid's transactionsSync endpoint (cursor-based, incremental)
        │
        ▼
New transactions are categorized and stored in Postgres
        │
        ▼
Dashboard aggregates transactions server-side per selected month
        │
        ▼
Category breakdown + 6-month trend rendered on the client
```

## Database schema

`User` → `PlaidItem` (one per connected bank) → `Account` (one per account at that bank) → `Transaction`, with a shared `Category` table populated from Plaid's own categorization.

## Getting started locally

### 1. Clone and install

```bash
git clone https://github.com/YOUR-USERNAME/finance-dashboard.git
cd finance-dashboard
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env` and `.env.local` (Prisma CLI reads `.env`, Next.js reads `.env.local`) and fill in:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Your Neon Postgres connection string (append `?sslmode=require`) |
| `NEXTAUTH_URL` | `http://localhost:3000` for local dev |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud Console → OAuth client credentials |
| `PLAID_CLIENT_ID` / `PLAID_SECRET` | Plaid Dashboard (free sandbox account) |
| `PLAID_ENV` | `sandbox` for local dev |
| `ENCRYPTION_KEY` | Generate with `openssl rand -hex 32` |

### 3. Push the database schema

```bash
npx prisma db push
```

### 4. Run it

```bash
npm run dev
```

Visit `http://localhost:3000`, sign in, click **Connect a bank**, and use Plaid's sandbox test credentials:

- Search for any test institution (e.g. "Platypus Bank")
- Username: `user_good`
- Password: `pass_good`

## A note on scope

This project uses Plaid, which currently supports banks in the United States, Canada, the United Kingdom, and parts of Europe — it does not yet support Indian banks. As a result, this runs against Plaid's sandbox environment with realistic simulated transaction data rather than live Indian bank accounts. The integration pattern (OAuth-style bank linking, encrypted token storage, incremental transaction sync, webhook-ready architecture) is the same one production fintech apps use; a real India-facing version would swap Plaid for a provider built on India's RBI-regulated Account Aggregator framework, such as Setu or Finvu.

## Possible next steps

- Plaid webhooks for automatic background sync instead of a manual button
- Budgets and spending limits per category
- CSV export of transaction history
- Multi-currency support

## License

MIT
