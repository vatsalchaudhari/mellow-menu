import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl as string;
const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[Supabase] Missing env vars. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env'
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  auth: {
    // No user auth in MVP — guest mode only
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
    storage: AsyncStorage,
  },
});

// ─── Typed query helpers ──────────────────────────────────────────────────────

export type Tables = {
  restaurants: {
    Row: {
      id: string;
      place_id: string;
      name: string;
      address: string;
      lat: number;
      lng: number;
      cuisine_type: string;
      google_rating: number | null;
      price_level: number | null;
      photo_reference: string | null;
      plant_friendly_rating: string;
      has_modifications: boolean;
      last_verified_at: string;
      is_operational: boolean;
      created_at: string;
    };
  };
  menu_items: {
    Row: {
      id: string;
      restaurant_id: string;
      name: string;
      description: string;
      price: number | null;
      section: string;
      dietary_tags: string[];
      is_available: boolean;
      last_verified_at: string;
      created_at: string;
    };
  };
  modifications: {
    Row: {
      id: string;
      menu_item_id: string;
      instructions: string;
      omit: string[];
      substitute: string[];
      confidence: 'confirmed' | 'suggested';
      source: 'curator' | 'ai_generated';
      created_at: string;
    };
  };
};
