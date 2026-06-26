import Constants from 'expo-constants';
import { PlaceRecord, MapRegion } from '@/types';

const API_KEY = Constants.expoConfig?.extra?.googleMapsApiKey as string;
const BASE_URL = 'https://maps.googleapis.com/maps/api';

// SF bounding box — used to constrain Nearby Search results
export const SF_BOUNDS = {
  north: 37.8324,
  south: 37.6398,
  east: -122.3272,
  west: -122.5278,
};

// ─── Nearby Restaurant Search ─────────────────────────────────────────────────

/**
 * Fetches restaurants near a lat/lng point from Google Places Nearby Search.
 * Returns up to `maxResults` places, handling pagination automatically.
 */
export async function fetchNearbyRestaurants(
  lat: number,
  lng: number,
  radiusMeters: number = 5000,
  maxResults: number = 60
): Promise<PlaceRecord[]> {
  const results: PlaceRecord[] = [];
  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      location: `${lat},${lng}`,
      radius: String(radiusMeters),
      type: 'restaurant',
      key: API_KEY,
      ...(pageToken ? { pagetoken: pageToken } : {}),
    });

    const resp = await fetch(`${BASE_URL}/place/nearbysearch/json?${params}`);
    if (!resp.ok) break;

    const data = await resp.json();
    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') break;

    const places: PlaceRecord[] = (data.results ?? []).map(parseNearbyResult);
    results.push(...places);

    pageToken = data.next_page_token;

    // Google requires a short delay before using next_page_token
    if (pageToken) await delay(2000);
  } while (pageToken && results.length < maxResults);

  return results.slice(0, maxResults);
}

// ─── Text Search (for zip / neighborhood search bar) ─────────────────────────

/**
 * Searches for restaurants by text query, constrained to the SF bounding box.
 */
export async function searchRestaurantsByText(query: string): Promise<PlaceRecord[]> {
  const params = new URLSearchParams({
    query: `${query} restaurant San Francisco`,
    type: 'restaurant',
    key: API_KEY,
    locationbias: `rectangle:${SF_BOUNDS.south},${SF_BOUNDS.west}|${SF_BOUNDS.north},${SF_BOUNDS.east}`,
  });

  const resp = await fetch(`${BASE_URL}/place/textsearch/json?${params}`);
  if (!resp.ok) return [];

  const data = await resp.json();
  if (data.status !== 'OK') return [];

  return (data.results ?? []).map(parseNearbyResult);
}

// ─── Place Detail (for a single restaurant's full info) ───────────────────────

export async function fetchPlaceDetail(placeId: string): Promise<PlaceRecord | null> {
  const params = new URLSearchParams({
    place_id: placeId,
    fields: 'place_id,name,formatted_address,geometry,types,rating,user_ratings_total,price_level,photos,business_status',
    key: API_KEY,
  });

  const resp = await fetch(`${BASE_URL}/place/details/json?${params}`);
  if (!resp.ok) return null;

  const data = await resp.json();
  if (data.status !== 'OK') return null;

  const r = data.result;
  return {
    placeId: r.place_id,
    name: r.name,
    address: r.formatted_address,
    lat: r.geometry.location.lat,
    lng: r.geometry.location.lng,
    cuisineType: inferCuisineType(r.types ?? []),
    googleRating: r.rating ?? null,
    userRatingsTotal: r.user_ratings_total ?? null,
    priceLevel: r.price_level ?? null,
    photoReference: r.photos?.[0]?.photo_reference ?? null,
    isOperational: r.business_status === 'OPERATIONAL',
  };
}

// ─── Photo URL ────────────────────────────────────────────────────────────────

export function getPhotoUrl(photoReference: string, maxWidth = 400): string {
  return `${BASE_URL}/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${API_KEY}`;
}

// ─── Geocode a zip code or address to lat/lng ─────────────────────────────────

export async function geocodeAddress(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  const params = new URLSearchParams({
    address: `${address}, San Francisco, CA`,
    key: API_KEY,
  });

  const resp = await fetch(`${BASE_URL}/geocode/json?${params}`);
  if (!resp.ok) return null;

  const data = await resp.json();
  if (data.status !== 'OK') return null;

  const loc = data.results?.[0]?.geometry?.location;
  return loc ? { lat: loc.lat, lng: loc.lng } : null;
}

// ─── Private helpers ──────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseNearbyResult(r: any): PlaceRecord {
  return {
    placeId: r.place_id,
    name: r.name,
    address: r.vicinity ?? r.formatted_address ?? '',
    lat: r.geometry.location.lat,
    lng: r.geometry.location.lng,
    cuisineType: inferCuisineType(r.types ?? []),
    googleRating: r.rating ?? null,
    userRatingsTotal: r.user_ratings_total ?? null,
    priceLevel: r.price_level ?? null,
    photoReference: r.photos?.[0]?.photo_reference ?? null,
    isOperational: r.business_status !== 'CLOSED_PERMANENTLY',
  };
}

const CUISINE_TYPE_MAP: Record<string, string> = {
  japanese_restaurant: 'Japanese',
  chinese_restaurant: 'Chinese',
  mexican_restaurant: 'Mexican',
  italian_restaurant: 'Italian',
  thai_restaurant: 'Thai',
  indian_restaurant: 'Indian',
  korean_restaurant: 'Korean',
  vietnamese_restaurant: 'Vietnamese',
  mediterranean_restaurant: 'Mediterranean',
  american_restaurant: 'American',
  pizza_restaurant: 'Pizza',
  burger_restaurant: 'Burgers',
  seafood_restaurant: 'Seafood',
  sushi_restaurant: 'Japanese',
  bar: 'Bar & Grill',
  cafe: 'Café',
  bakery: 'Bakery',
};

function inferCuisineType(types: string[]): string {
  for (const t of types) {
    if (CUISINE_TYPE_MAP[t]) return CUISINE_TYPE_MAP[t];
  }
  if (types.includes('food')) return 'Restaurant';
  return 'Restaurant';
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
