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
  price: number;
  section: string;
  dietaryTags: DietaryTag[];
  isAvailable: boolean;
  lastVerifiedAt: string;
  modifications: Modification[];
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  cuisineType: string;
  plantFriendlyRating: PlantFriendlyRating;
  distanceMiles: number;
  lastVerifiedAt: string;
  menuItems: MenuItem[];
}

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

export type DietaryFilter = 'ALL' | 'VEGAN' | 'VEGETARIAN' | 'VEGAN_MODIFIABLE';
