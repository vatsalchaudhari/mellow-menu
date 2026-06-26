import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Restaurant, PlantFriendlyRating } from '@/types';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

const RATING_CONFIG: Record<PlantFriendlyRating, { label: string; color: string; bg: string }> = {
  fully_vegan: { label: '🌿 Fully Vegan', color: Colors.vegan, bg: Colors.veganBg },
  vegan_menu: { label: '🌱 Vegan Menu', color: Colors.vegan, bg: Colors.veganBg },
  modifiable_options: { label: '✏️ Modifiable Options', color: Colors.modifiable, bg: Colors.modifiableBg },
  limited_options: { label: '⚠️ Limited Options', color: Colors.textMuted, bg: Colors.creamDark },
};

interface Props {
  restaurant: Restaurant;
  onPress: (restaurant: Restaurant) => void;
}

export function RestaurantCard({ restaurant, onPress }: Props) {
  const rating = RATING_CONFIG[restaurant.plantFriendlyRating];
  const itemCount = restaurant.menuItems.filter((i) => i.isAvailable).length;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(restaurant)}
      accessibilityRole="button"
      accessibilityLabel={`${restaurant.name}, ${restaurant.cuisineType}, ${rating.label}`}
      activeOpacity={0.75}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {restaurant.name}
          </Text>
          <Text style={styles.distance}>{restaurant.distanceMiles} mi</Text>
        </View>
        <Text style={styles.cuisine}>{restaurant.cuisineType}</Text>
      </View>

      <View style={styles.footer}>
        <View style={[styles.ratingBadge, { backgroundColor: rating.bg }]}>
          <Text style={[styles.ratingLabel, { color: rating.color }]}>{rating.label}</Text>
        </View>
        <Text style={styles.itemCount}>{itemCount} menu items</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  name: {
    ...Typography.h3,
    flex: 1,
    marginRight: Spacing.sm,
  },
  distance: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  cuisine: {
    ...Typography.bodySmall,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  ratingBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemCount: {
    ...Typography.caption,
  },
});
