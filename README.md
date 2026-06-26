# Mellow Menu

A mobile app helping plant-based eaters discover and customize menu options at omnivore restaurants.

**MVP scope:** San Francisco restaurants · Guest mode (no accounts) · Local-first saved orders

---

## Quick Start

```bash
# 1. Install Node.js (https://nodejs.org) if you haven't yet
# 2. Install dependencies
npm install

# 3. Start the Expo dev server
npx expo start

# 4. Scan the QR code with the Expo Go app (iOS/Android)
```

## Project Structure

```
MellowMenu/
├── app/                    # Expo Router screens
│   ├── (tabs)/
│   │   ├── index.tsx       # Discover / Search screen
│   │   └── saved.tsx       # Saved Orders screen
│   ├── restaurant/[id].tsx # Restaurant menu screen
│   └── menu-item/[id].tsx  # Item detail + modification screen
├── components/             # Reusable UI components
│   ├── DietaryBadge.tsx
│   ├── DietaryFilterBar.tsx
│   ├── MenuItemCard.tsx
│   └── RestaurantCard.tsx
├── constants/
│   └── theme.ts            # Colors, spacing, typography
├── data/
│   └── restaurants.json    # Local seed data (3 SF restaurants)
├── hooks/
│   └── useSavedOrders.ts   # AsyncStorage persistence hook
├── types/
│   └── index.ts            # TypeScript types (mirrors PRD data model)
└── PRD.md                  # Product Requirements Document
```

## Adding More Restaurants

Edit `data/restaurants.json`. Follow the schema in `types/index.ts`.
Each restaurant needs: `id`, `name`, `address`, `lat`, `lng`, `cuisineType`, `plantFriendlyRating`, `distanceMiles`, `lastVerifiedAt`, and `menuItems[]`.

Each `menuItem` needs at least one entry in `modifications[]` to show the "How to Order Plant-Based" section.

## Tech Stack

- **Framework:** Expo (React Native) with Expo Router
- **Navigation:** File-based routing via Expo Router
- **State / Persistence:** React hooks + AsyncStorage (local-first, no backend)
- **Language:** TypeScript (strict mode)
- **Data:** Static JSON (no backend required for MVP)
