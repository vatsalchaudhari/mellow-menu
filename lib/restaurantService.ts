/**
 * Restaurant Service
 *
 * Single access point for all restaurant data. Merges the two data layers:
 *   - Discovery layer: Google Places (all SF restaurants — map pins, names, locations)
 *   - Content layer:   Supabase (curated restaurants — menus, modifications)
 *
 * For MVP performance, discovery pins are fetched from our Supabase
 * `restaurants` table (pre-populated via a one-time Google Places import)
 * rather than hitting Google Places API at runtime. This avoids per-request
 * billing and enables offline-capable caching.
 */

import { supabase } from './supabase';
import { Restaurant, MenuItem, Modification, MapPin, DietaryFilter, DietaryTag } from '@/types';

// ─── Map Pins (lightweight — all SF restaurants) ──────────────────────────────

/**
 * Returns all SF restaurant pins for the map view.
 * Only fetches id, place_id, name, lat, lng, has_modifications — keeps payload tiny.
 */
export async function fetchMapPins(): Promise<MapPin[]> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('place_id, name, lat, lng, has_modifications')
    .eq('is_operational', true)
    .order('name');

  if (error) {
    console.error('[restaurantService] fetchMapPins error:', error.message);
    return [];
  }

  return (data ?? []).map((r) => ({
    placeId: r.place_id,
    name: r.name,
    lat: r.lat,
    lng: r.lng,
    status: r.has_modifications ? 'green' : 'gray',
  }));
}

// ─── Restaurant Detail (summary — for bottom sheet on map tap) ────────────────

/**
 * Fetches a single restaurant's summary card data by Google Place ID.
 * Does NOT include menu items — call fetchMenuItems separately.
 */
export async function fetchRestaurantByPlaceId(placeId: string): Promise<Restaurant | null> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('place_id', placeId)
    .single();

  if (error || !data) return null;
  return rowToRestaurant(data);
}

export async function fetchRestaurantById(id: string): Promise<Restaurant | null> {
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return rowToRestaurant(data);
}

// ─── Menu Items ───────────────────────────────────────────────────────────────

/**
 * Fetches all menu items + modifications for a restaurant.
 * Uses a join to avoid N+1 queries.
 */
export async function fetchMenuItems(
  restaurantId: string,
  filter: DietaryFilter = 'ALL'
): Promise<MenuItem[]> {
  let query = supabase
    .from('menu_items')
    .select(`
      *,
      modifications (*)
    `)
    .eq('restaurant_id', restaurantId)
    .eq('is_available', true)
    .order('section')
    .order('name');

  // Server-side filter — avoids fetching unused items
  if (filter !== 'ALL') {
    const tag = filter as DietaryTag;
    query = query.contains('dietary_tags', [tag]);
  }

  const { data, error } = await query;
  if (error) {
    console.error('[restaurantService] fetchMenuItems error:', error.message);
    return [];
  }

  return (data ?? []).map(rowToMenuItem);
}

// ─── Search ───────────────────────────────────────────────────────────────────

/**
 * Full-text search across restaurant names in Supabase.
 * Falls back to ILIKE for MVP (full-text search index can be added later).
 */
export async function searchRestaurants(query: string): Promise<Restaurant[]> {
  if (!query.trim()) return [];

  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('is_operational', true)
    .ilike('name', `%${query.trim()}%`)
    .order('name')
    .limit(20);

  if (error) return [];
  return (data ?? []).map(rowToRestaurant);
}

// ─── Row mappers (DB snake_case → app camelCase) ──────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToRestaurant(r: any): Restaurant {
  return {
    id: r.id,
    placeId: r.place_id,
    name: r.name,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    cuisineType: r.cuisine_type,
    googleRating: r.google_rating,
    priceLevel: r.price_level,
    photoReference: r.photo_reference,
    plantFriendlyRating: r.plant_friendly_rating,
    distanceMiles: r.distance_miles ?? null,
    lastVerifiedAt: r.last_verified_at,
    hasModifications: r.has_modifications,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToMenuItem(r: any): MenuItem {
  return {
    id: r.id,
    restaurantId: r.restaurant_id,
    name: r.name,
    description: r.description,
    price: r.price,
    section: r.section,
    dietaryTags: r.dietary_tags as DietaryTag[],
    isAvailable: r.is_available,
    lastVerifiedAt: r.last_verified_at,
    modifications: (r.modifications ?? []).map(rowToModification),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToModification(r: any): Modification {
  return {
    id: r.id,
    menuItemId: r.menu_item_id,
    instructions: r.instructions,
    omit: r.omit ?? [],
    substitute: r.substitute ?? [],
    confidence: r.confidence,
    source: r.source,
  };
}
