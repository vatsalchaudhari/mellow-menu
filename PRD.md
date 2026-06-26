# Mellow Menu — Product Requirements Document (PRD)

**Version:** 0.2 — MVP (decisions locked)  
**Status:** Active  
**Last Updated:** 2026-06-26  
**Author:** Product & Architecture Team

---

## 1. Executive Summary

Mellow Menu is a mobile-first application that empowers plant-based eaters — vegans, vegetarians, and flexitarians — to confidently dine at omnivore restaurants. Today, these diners face a fragmented and anxiety-inducing experience: menus rarely surface vegan/vegetarian options clearly, modifications are buried in fine print or require awkward server interactions, and there is no single source of truth for "what can I actually eat here?" Mellow Menu solves this by aggregating restaurant menus, surfacing plant-based-compatible items with AI-assisted modification suggestions (e.g., "order the pasta, hold the parmesan, sub olive oil"), and enabling users to bookmark and share their go-to orders. The MVP focuses on discovery and customization friction — getting a plant-based diner from "I don't know what to eat here" to "I know exactly what to order" in under 60 seconds.

---

## 2. Target Audience

### Persona 1 — "The Committed Vegan" (Primary)
- **Name:** Alex, 28, urban professional
- **Diet:** Strict vegan (no animal products)
- **Pain Points:** Feels anxious at social dining situations; spends significant time pre-researching restaurants; often discovers mid-meal that a dish contains hidden animal products (butter, broth, cheese)
- **Goal:** Arrive at any restaurant with confidence, knowing which dishes are modifiable and how to order them
- **Device Usage:** iPhone, heavy app user, expects polished UX

### Persona 2 — "The Flexitarian Explorer" (Secondary)
- **Name:** Jordan, 34, parent, suburban/urban
- **Diet:** Mostly plant-based but not strict; dines out frequently with mixed-diet groups
- **Pain Points:** Does not want to "be difficult" at restaurants; wants to find satisfying options quickly without making the whole table wait
- **Goal:** Identify the best plant-based option on any menu in seconds, without deep research
- **Device Usage:** Android or iPhone, prefers simplicity over features

---

## 3. Core Goals & Non-Goals

### Goals (MVP)

| # | Goal | Success Metric |
|---|------|----------------|
| G1 | Users can search for a restaurant by name or location and view its menu | Search returns results in < 2 seconds; menu loads in < 3 seconds |
| G2 | Users can filter menu items by dietary tag (Vegan, Vegetarian, Vegan-Modifiable) | Filter applies instantly; zero items shown outside the selected tag |
| G3 | Each menu item displays at least one AI-generated or curated modification suggestion for plant-based diners | ≥ 80% of items at top-50 supported restaurants have a modification populated |
| G4 | Users can bookmark/save a specific order configuration (item + modifications) for future reference | Saved order persists across app sessions and is retrievable within 2 taps |
| G5 | Users can share a saved order as a plain-text summary (e.g., copy to clipboard or share sheet) | Share action produces a readable, copy-pasteable order string in < 1 second |

### Non-Goals (Explicitly Out of Scope for MVP)

- **Real-time menu sync:** No live API integration with restaurant POS systems or third-party delivery platforms (DoorDash, Uber Eats) in V1. Menus are curated/seeded manually or via one-time scrapes.
- **User-generated content / reviews:** No community ratings, photos, comments, or crowdsourced menu edits in V1.
- **In-app ordering or reservations:** Mellow Menu is a discovery and customization tool, not a transactional platform. No payment flows in V1.
- **Nutritional data:** No calorie counts, macronutrients, or allergen matrices beyond dietary tags in V1.
- **Restaurant-facing portal:** No dashboard, claiming, or management tool for restaurant owners in V1.

---

## 4. User Stories & Acceptance Criteria

### Critical Path Flow

```
Search Restaurant → View Menu → Filter by Diet Tag → View Item + Modification → Save/Share Order
```

---

#### US-01: Restaurant Search

> **As a** plant-based diner, **I want to** search for a restaurant by name or my current location **so that** I can quickly find its Mellow Menu profile.

**Acceptance Criteria:**

- [ ] AC-01.1: Given the user types ≥ 2 characters in the search field, the app displays matching restaurant suggestions within 2 seconds.
- [ ] AC-01.2: Given the user taps "Near Me," the app requests location permission and returns restaurants within a configurable radius (default: 5 miles/8 km).
- [ ] AC-01.3: Given no results are found, the app displays an empty state message: "We haven't added this restaurant yet. Want to request it?" with a request CTA.
- [ ] AC-01.4: Search results display: restaurant name, cuisine type, distance (if location is enabled), and a plant-based friendliness badge (e.g., "Vegan-Friendly," "Modifiable Options Available").

---

#### US-02: Menu Browsing & Dietary Filtering

> **As a** committed vegan, **I want to** filter a restaurant's menu by dietary category **so that** I only see items I can eat or modify.

**Acceptance Criteria:**

- [ ] AC-02.1: The menu screen displays a filter bar with at minimum three options: **All**, **Vegetarian**, **Vegan**, and **Vegan-Modifiable**.
- [ ] AC-02.2: Selecting a filter immediately hides all non-matching items without a full page reload.
- [ ] AC-02.3: Each menu item card displays: item name, brief description, price (if available), and dietary tag badge(s).
- [ ] AC-02.4: If a selected filter returns zero results, the app displays: "No [Vegan] items found — but check the Vegan-Modifiable tab."

---

#### US-03: Viewing Modification Suggestions

> **As a** plant-based diner, **I want to** see clear modification instructions for a menu item **so that** I know exactly how to order it plant-based without guessing.

**Acceptance Criteria:**

- [ ] AC-03.1: Tapping a menu item expands a detail view showing: item name, full description, and a "How to Order Plant-Based" section.
- [ ] AC-03.2: The modification section lists specific substitutions/omissions (e.g., "Remove: Parmesan. Sub: Extra olive oil. Ask for: Sauce on the side").
- [ ] AC-03.3: Each modification is tagged with a confidence indicator: **Confirmed** (verified by a human curator) or **Suggested** (AI-generated).
- [ ] AC-03.4: If no modification is available, the item detail view displays: "We don't have a modification for this yet."

---

#### US-04: Saving an Order Configuration

> **As a** returning user, **I want to** save a specific item and its modifications **so that** I can quickly reference my go-to order on future visits.

**Acceptance Criteria:**

- [ ] AC-04.1: A "Save Order" button is present on every menu item detail view.
- [ ] AC-04.2: Tapping "Save Order" adds the item (with selected modifications) to a "My Saved Orders" list, accessible from the home tab.
- [ ] AC-04.3: Saved orders persist across app closes and device restarts (local persistence minimum; cloud sync is a stretch goal).
- [ ] AC-04.4: Users can delete a saved order via swipe-to-delete or a long-press context menu.
- [ ] AC-04.5: The "My Saved Orders" list is accessible without requiring account creation (guest mode supported).

---

#### US-05: Sharing an Order

> **As a** plant-based diner, **I want to** share my customized order as plain text **so that** I can send it to a friend or paste it into a notes app before heading to the restaurant.

**Acceptance Criteria:**

- [ ] AC-05.1: A "Share" action is present on the item detail view and on each saved order card.
- [ ] AC-05.2: Tapping "Share" invokes the native OS share sheet with a pre-populated plain-text summary: `[Restaurant Name] — [Item Name]: [Modification instructions]`.
- [ ] AC-05.3: The share action completes in < 1 second.
- [ ] AC-05.4: The shared text does not include any app-specific formatting that would break readability in SMS or notes apps.

---

## 5. High-Level Data Model

### Core Entities

```
┌─────────────┐       ┌──────────────────┐       ┌──────────────────────┐
│    User     │       │   Restaurant     │       │      MenuItem        │
│─────────────│       │──────────────────│       │──────────────────────│
│ id (UUID)   │       │ id (UUID)        │       │ id (UUID)            │
│ device_id   │       │ name             │       │ restaurant_id (FK)   │
│ created_at  │       │ address          │       │ name                 │
│ preferences │       │ lat / lng        │       │ description          │
│             │       │ cuisine_type     │       │ price                │
└─────────────┘       │ plant_friendly   │       │ section / category   │
       │              │   _rating        │       │ dietary_tags []      │
       │              │ last_verified_at │       │ is_available         │
       │              └──────────────────┘       │ created_at           │
       │                       │                 │ last_verified_at     │
       │                       │ 1:many          └──────────────────────┘
       │                       └─────────────────────────┐
       │                                                  │ 1:many
       │                                     ┌───────────────────────────┐
       │                                     │      Modification         │
       │                                     │───────────────────────────│
       │                                     │ id (UUID)                 │
       │                                     │ menu_item_id (FK)         │
       │                                     │ instructions []           │
       │                                     │ omit []                   │
       │                                     │ substitute []             │
       │                                     │ confidence: enum          │
       │                                     │   (confirmed | suggested) │
       │                                     │ source: enum              │
       │                                     │   (curator | ai_generated)│
       │                                     └───────────────────────────┘
       │
       │ 1:many
┌──────────────────────┐
│     SavedOrder       │
│──────────────────────│
│ id (UUID)            │
│ user_id (FK)         │
│ menu_item_id (FK)    │
│ modification_id (FK) │
│ custom_notes         │
│ created_at           │
└──────────────────────┘
```

### Relationships Summary

| Relationship | Cardinality | Notes |
|---|---|---|
| Restaurant → MenuItem | One-to-Many | A restaurant has many menu items |
| MenuItem → Modification | One-to-Many | An item can have multiple modification suggestions (e.g., one per dietary tag) |
| User → SavedOrder | One-to-Many | A user can save many orders |
| SavedOrder → MenuItem | Many-to-One | Each saved order references a single item |
| SavedOrder → Modification | Many-to-One | Each saved order references the chosen modification (nullable if none) |

### Dietary Tags (Enum)
`VEGAN` | `VEGETARIAN` | `VEGAN_MODIFIABLE` | `VEGETARIAN_MODIFIABLE` | `NONE`

---

## 6. Technical Constraints

### 6.1 Target Platforms
- **MVP Platform:** iOS (React Native or Swift — TBD) and Android (React Native cross-compile)
- **Minimum OS Support:** iOS 16+, Android 10 (API 29)+
- **Web:** Out of scope for MVP; may be considered for V1.1 as a progressive web app

### 6.2 Performance Requirements

| Requirement | Target |
|---|---|
| Restaurant search results | < 2 seconds (P95) on 4G |
| Menu page initial load | < 3 seconds (P95) on 4G |
| Filter application | < 100ms (instant, client-side) |
| Share action | < 1 second |
| Cold app launch to home screen | < 2 seconds on mid-range device |

### 6.3 Offline & Caching
- **Menu data caching:** Once a user views a restaurant's menu, it must be cached locally (minimum 24-hour TTL) so it is accessible without a network connection.
- **Saved orders:** Must function fully offline (local-first storage, e.g., SQLite / AsyncStorage / CoreData).
- **Search:** Requires network; a graceful offline empty state must be shown if the device has no connectivity.

### 6.4 Security & Privacy
- **No PII required for core functionality:** The app must be fully functional in guest mode (no account creation). If account creation is offered (stretch goal), email/password or Sign in with Apple/Google are the only accepted auth methods.
- **Location data:** Used transiently for nearby search only; not stored on the server or logged.
- **Data at rest:** Saved orders stored locally are not encrypted in V1 (no sensitive data). If cloud sync is added, transport must use TLS 1.2+.
- **Analytics:** Only aggregate, anonymized event tracking (e.g., screen views, filter taps). No individual user behavior profiles in V1.

### 6.5 Accessibility
- All interactive elements must meet **WCAG 2.1 AA** contrast and touch-target (44×44pt minimum) requirements.
- VoiceOver (iOS) and TalkBack (Android) must be functional for the critical path flow.

### 6.6 Backend Architecture (Guiding Principles)
- **API:** RESTful JSON API (GraphQL as a stretch consideration for V2)
- **Database:** Relational (PostgreSQL preferred) for structured menu/modification data
- **AI Modification Generation:** Modifications flagged as `ai_generated` should be produced via a prompt pipeline (e.g., OpenAI GPT-4o) at content-ingestion time, not at request time, to eliminate latency
- **Content Management:** A lightweight internal admin tool (or headless CMS) for curators to verify and update modifications; this is an internal tool, not a user-facing feature

---

## 7. Discovery & Data Architecture

### 7.1 Two-Layer Data Model

The app separates *discovery* (all SF restaurants) from *modification content* (curated subset):

| Layer | Source | Coverage | Latency to update |
|---|---|---|---|
| Discovery | Google Places API | ~7,000 SF restaurants | Real-time |
| Modification content | Supabase (Postgres) | 30–50 curated restaurants at launch | Instant (no app update needed) |

Restaurants are linked between layers via **Google Place ID** as the shared key.

### 7.2 Map Pin States

- **Green pin** — restaurant has ≥1 verified modification in Supabase
- **Gray pin** — restaurant exists in Google Places but has no modification data yet

Both pin types are tappable. Gray pins show: *"Modifications coming soon — request this restaurant."*

### 7.3 Restaurant Data Acquisition

- **Discovery layer:** Google Places API (Places Search + Place Details). Filter by `type:restaurant` within SF bounding box. Pull name, address, lat/lng, cuisine, hours, photos, Place ID.
- **Modification layer:** Manual curation by founder. Target the top 30–50 SF restaurants by Google rating × review count — i.e., the restaurants plant-based diners most commonly get taken to. Menus verified against restaurant websites or in person.
- **AI-assist:** GPT-4o used at ingestion time (not request time) to draft modification suggestions; all suggestions reviewed and either marked `confirmed` (human-verified) or `suggested` (AI-generated, caveat shown in UI).
- **Data hygiene:** Before entering any restaurant, verify it is currently open. Google Places `business_status: OPERATIONAL` is the minimum check; cross-reference with the restaurant's own website.

### 7.4 Primary UX Flow (Map-First)

```
Open app → Full-screen map (SF) → Browse / search by zip or neighborhood
         → Tap green pin → Bottom sheet: restaurant card
         → "View Menu" → Menu screen with dietary filter bar
         → Tap item → Item detail + modification instructions
         → "Save Order" → Saved Orders tab
```

---

## Appendix: Resolved Decisions (Locked for MVP)

The following decisions were confirmed during the pre-implementation alignment session on 2026-06-26.

| # | Decision | Resolution | Rationale |
|---|---|---|---|
| D-1 | Restaurant data strategy | **Two-layer:** Google Places API for all SF discovery; manual curation for modifications on top 30–50 restaurants | Quality-gated: modifications only shown where verified; gray pins honest about gaps |
| D-2 | User accounts & cloud sync | **Guest mode only (local-first).** No account creation in MVP. Saved orders persisted on-device via AsyncStorage. | Eliminates auth infrastructure; device ID is sufficient for V1 |
| D-3 | Geographic scope | **San Francisco for MVP.** South Bay / broader Bay Area as first post-launch expansion. | Manageable curation burden, high target persona density |
| D-4 | Primary discovery UX | **Map-first.** Full-screen map with all SF restaurant pins. Green = has modifications. Gray = no data yet. | Most impressive for demos; matches in-context use case (user is physically in SF) |
| D-5 | Map pin design | **Binary (green/gray).** Green = verified modifications exist. Gray = listed but no data. | Honest, simple, no need to rate all 7,000 restaurants before launch |
| D-6 | Launch target | **TestFlight in 2 weeks.** Public App Store after first round of user feedback. | Validate core loop before paying Apple's review lottery |

### Implications for Architecture

- **No auth service required** in V1. User identity is a `device_id` (UUID generated on first install). Remove `User` table from backend; `SavedOrder` is stored locally only.
- **Backend data scope at launch:** Target 30–75 San Francisco restaurants across the top cuisine types frequented by plant-based diners (e.g., Italian, Mexican, Japanese, American/Burgers, Mediterranean).
- **Content pipeline V1:** A lightweight internal admin UI (or Airtable-backed CMS) will be used by one curator to enter and verify restaurant menus and modifications manually.
- **Automation hook:** The data schema must be designed to support a future automated ingestion pipeline (e.g., a scraper or third-party API populating the same `Restaurant`/`MenuItem`/`Modification` tables) without a breaking migration.

---

*End of PRD v0.1 — Decisions Locked 2026-06-26*
