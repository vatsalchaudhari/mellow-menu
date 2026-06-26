// ─── Dietary & Modification Enums ────────────────────────────────────────────

export type DietaryTag =
  | 'VEGAN'
  | 'VEGETARIAN'
  | 'VEGAN_MODIFIABLE'
  | 'VEGETARIAN_MODIFIABLE'
  | 'NONE';

export type ModificationConfidence = 'confirmed' | 'suggested';
export type ModificationSource = 'curator' | 'ai_generated';

export type PlantFriendlyRating =
  | 'fully_vegan'
  | 'vegan_menu'
  | 'modifiable_options'
  | 'limited_options';

export type DietaryFilter = 'ALL' | 'VEGAN' | 'VEGETARIAN' | 'VEGAN_MODIFIABLE';

// ─── Map Pin ──────────────────────────────────────────────────────────────────

/**
 * green  = restaurant has ≥1 verified modification in Supabase
 * gray   = in Google Places but no modification data yet
 */
export type PinStatus = 'green' | 'gray';

export interface MapPin {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  status: PinStatus;
}

// ─── Google Places Layer ──────────────────────────────────────────────────────

/** Raw shape returned from Google Places API / our DB discovery table */
export interface PlaceRecord {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  cuisineType: string;
  googleRating: number | null;
  userRatingsTotal: number | null;
  priceLevel: 1 | 2 | 3 | 4 | null;
  photoReference: string | null;
  isOperational: boolean;
}

// ─── Supabase Curated Layer ───────────────────────────────────────────────────

export interface Modification {
  id: string;
  menuItemId: string;
  instructions: string;
  omit: string[];
  substitute: string[];
  confidence: ModificationConfidence;
  source: ModificationSource;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number | null;
  section: string;
  dietaryTags: DietaryTag[];
  isAvailable: boolean;
  lastVerifiedAt: string;
  modifications: Modification[];
}

/**
 * Full restaurant record — combines Google Places discovery data
 * with Supabase curated content.
 *
 * `menuItems` is populated only when the user drills into the menu screen.
 * It is absent on list/map views to keep payloads small.
 */
export interface Restaurant {
  // Identity — shared key between Google Places and Supabase
  id: string;           // Supabase UUID (primary key in our DB)
  placeId: string;      // Google Place ID

  // Discovery layer (from Google Places)
  name: string;
  address: string;
  lat: number;
  lng: number;
  cuisineType: string;
  googleRating: number | null;
  priceLevel: 1 | 2 | 3 | 4 | null;
  photoReference: string | null;

  // Curated layer (from Supabase)
  plantFriendlyRating: PlantFriendlyRating;
  distanceMiles: number | null;
  lastVerifiedAt: string;
  hasModifications: boolean;  // true = green pin; false = gray pin

  // Populated on-demand (menu detail screen only)
  menuItems?: MenuItem[];
}

// ─── Local-First User Data ────────────────────────────────────────────────────

export interface SavedOrder {
  id: string;
  menuItemId: string;
  restaurantId: string;
  restaurantName: string;
  menuItemName: string;
  modificationId: string | null;
  modificationInstructions: string | null;
  customNotes: string;
  createdAt: string;
}

// ─── Search / UI State ────────────────────────────────────────────────────────

export interface SearchFilters {
  dietaryFilter: DietaryFilter;
  cuisineType: string | null;
  maxDistanceMiles: number | null;
  showOnlyWithModifications: boolean;
}

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

// Default SF map center
export const SF_REGION: MapRegion = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};
