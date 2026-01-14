# Synq Tech — NFC Business Cards & Digital Profiles

Pronounced “Sync.” Modern tap-to-share identity for professionals and teams across Africa. NFC business cards, wristbands, and link‑in‑bio profiles with real‑time analytics.

- Frontend: Vite + React + TypeScript + Tailwind + shadcn/ui
- Data/Auth: Supabase (Postgres + Auth)
- State/Queries: React Query
- Analytics: First‑party event logging (NFC taps, views, saves, shares)

Live/Preview

- App: https://synqtech-tap-demo.netlify.app (replace with your domain)

---

## Features

- Digital profiles and link‑in‑bio pages
- NFC card tap → logs “nfc_tap” then redirects to profile
- Analytics Dashboard: views, NFC taps, saves, shares, device mix, locations, time‑of‑day
- Subscription gating: Free vs Pro/Business
- PWA-ready meta and icons, SEO‑friendly head tags

---

## Quick Start

Requirements

- Node.js 18+ (use nvm if possible)
- npm or pnpm

Setup

```bash
# 1) Clone
git clone <YOUR_REPO_URL>
cd <YOUR_PROJECT_DIR>

# 2) Install deps
npm i

# 3) Environment (create from example)
cp .env.example .env.local
# then edit .env.local (see Env vars below)

# 4) Start dev server
npm run dev
# http://localhost:8080
```
