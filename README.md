# Mellow Menu

A mobile app helping plant-based eaters discover and customize menu options at omnivore restaurants in San Francisco.

**MVP scope:** San Francisco · Map-first discovery · Guest mode (no accounts) · Local-first saved orders · TestFlight target

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Expo App (React Native)               │
│                                                         │
│  Discovery layer          Content layer                 │
│  ──────────────           ─────────────                 │
│  Google Places API   →    Supabase (Postgres)           │
│  All ~7k SF restaurants   30–50 curated restaurants     │
│  Names, pins, photos      Menus + modifications         │
│                                                         │
│  User data layer                                        │
│  ───────────────                                        │
│  AsyncStorage (local)                                   │
│  Saved orders — no backend needed                       │
└─────────────────────────────────────────────────────────┘
```

### Map pin logic
- **Green pin 🌿** — restaurant has verified modification data in Supabase
- **Gray pin** — restaurant exists in Google Places but no modification data yet

---

## Quick Start

### Prerequisites

- Node.js 18+ — [nodejs.org](https://nodejs.org)
- Expo Go app on your phone — [expo.dev/go](https://expo.dev/go)

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
# Fill in your Supabase and Google Maps API keys
```

You need three keys. See `.env.example` for links to each console.

### 3. Set up the database

1. Create a free [Supabase](https://supabase.com) project
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Copy your project URL and anon key into `.env`

### 4. Start the dev server

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone.

---

## Project Structure

```
MellowMenu/
├── app/                         # Expo Router screens (file-based routing)
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab bar config (Discover map + Saved)
│   │   ├── index.tsx            # 🗺️ Full-screen map — primary screen
│   │   └── saved.tsx            # 🌿 Saved orders
│   ├── restaurant/[id].tsx      # Menu screen with dietary filter
│   ├── menu-item/[id].tsx       # Item detail + modification + save/share
│   └── _layout.tsx              # Root layout
├── components/
│   ├── RestaurantBottomSheet.tsx # Slides up when a map pin is tapped
│   ├── DietaryBadge.tsx
│   ├── DietaryFilterBar.tsx
│   ├── MenuItemCard.tsx
│   └── RestaurantCard.tsx
├── lib/
│   ├── supabase.ts              # Supabase client + type helpers
│   ├── googlePlaces.ts          # Google Places API wrapper
│   └── restaurantService.ts     # Data access layer (merges both sources)
├── supabase/
│   └── schema.sql               # Run this in Supabase SQL Editor
├── constants/
│   └── theme.ts                 # Colors, spacing, typography
├── hooks/
│   └── useSavedOrders.ts        # AsyncStorage CRUD for saved orders
├── types/
│   └── index.ts                 # TypeScript types (mirrors PRD data model)
├── data/
│   └── restaurants.json         # Legacy seed data — kept for reference
├── .env.example                 # Required env vars (copy to .env)
└── PRD.md                       # Product Requirements Document
```

---

## Adding Restaurant Data

### One-time Google Places import

Run this script to seed Supabase with all SF restaurant pins (replace `YOUR_API_KEY`):

```bash
# Coming soon — see lib/googlePlaces.ts for the API wrapper
```

### Curating modifications (manual)

1. Open your Supabase project dashboard
2. Navigate to **Table Editor > restaurants**
3. For a restaurant you want to curate:
   - Set `plant_friendly_rating` to the appropriate value
   - Insert rows into `menu_items` and `modifications`
   - The `has_modifications` column updates automatically via a DB trigger

---

## Supabase + GitHub Setup

This repo is structured for Supabase GitHub integration:

```
supabase/
  config.toml
  migrations/
    20250626000000_initial_schema.sql
```

In Supabase Dashboard → **Project Settings → Integrations → GitHub**:

1. Authorize GitHub (if not already done)
2. Select this repository: `mellow-menu`
3. Set **Working directory** to `.` (repo root)
4. Enable integration

**Important:** Never commit real API keys. Keep secrets in `.env` (gitignored) or Supabase dashboard env vars.


| Layer | Technology |
|---|---|
| Framework | Expo SDK 52 + Expo Router (file-based routing) |
| Language | TypeScript (strict mode) |
| Maps | react-native-maps (Google Maps provider) |
| Backend / DB | Supabase (Postgres + auto REST API) |
| Local storage | AsyncStorage (saved orders, offline) |
| Restaurant discovery | Google Places API |
| Location | expo-location |

---

## 2-Week Build Plan

| Week | Focus |
|---|---|
| Week 1 | Google Places import → all SF pins on map. Supabase connected. Map + bottom sheet working. |
| Week 2 | Curate top 30–50 restaurants. Menu + modification screens polished. TestFlight build. |
