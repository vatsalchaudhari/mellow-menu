import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Image,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Restaurant, PlantFriendlyRating } from '@/types';
import { getPhotoUrl } from '@/lib/googlePlaces';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

const RATING_CONFIG: Record<PlantFriendlyRating, { label: string; color: string; bg: string }> = {
  fully_vegan:       { label: '🌿 Fully Vegan',       color: Colors.vegan,    bg: Colors.veganBg },
  vegan_menu:        { label: '🌱 Vegan Menu',         color: Colors.vegan,    bg: Colors.veganBg },
  modifiable_options:{ label: '✏️ Modifiable Options', color: Colors.modifiable, bg: Colors.modifiableBg },
  limited_options:   { label: '⚠️ Limited Options',    color: Colors.textMuted, bg: Colors.creamDark },
};

function PriceLevel({ level }: { level: number | null }) {
  if (!level) return null;
  const filled = '$'.repeat(level);
  const empty = '$'.repeat(4 - level);
  return (
    <Text style={styles.price}>
      <Text style={styles.priceFilled}>{filled}</Text>
      <Text style={styles.priceEmpty}>{empty}</Text>
    </Text>
  );
}

interface Props {
  restaurant: Restaurant | null;
  isLoading: boolean;
  onDismiss: () => void;
}

export function RestaurantBottomSheet({ restaurant, isLoading, onDismiss }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(300)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const isVisible = isLoading || !!restaurant;

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 300,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, translateY, opacity]);

  if (!isVisible) return null;

  const photoUrl =
    restaurant?.photoReference ? getPhotoUrl(restaurant.photoReference, 600) : null;
  const rating =
    restaurant ? RATING_CONFIG[restaurant.plantFriendlyRating] : null;

  function handleViewMenu() {
    if (!restaurant) return;
    router.push({
      pathname: '/restaurant/[id]',
      params: { id: restaurant.id },
    });
  }

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          paddingBottom: insets.bottom + Spacing.sm,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      {/* Drag handle */}
      <View style={styles.handle} />

      {/* Dismiss button */}
      <TouchableOpacity
        style={styles.dismissButton}
        onPress={onDismiss}
        accessibilityLabel="Close restaurant preview"
        accessibilityRole="button"
        hitSlop={{ top: 10, left: 10, right: 10, bottom: 10 }}
      >
        <Text style={styles.dismissIcon}>✕</Text>
      </TouchableOpacity>

      {isLoading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={Colors.sage} />
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      ) : restaurant ? (
        <View style={styles.content}>
          {/* Photo */}
          {photoUrl && (
            <Image
              source={{ uri: photoUrl }}
              style={styles.photo}
              resizeMode="cover"
              accessibilityLabel={`Photo of ${restaurant.name}`}
            />
          )}

          <View style={styles.details}>
            {/* Name + rating row */}
            <View style={styles.nameRow}>
              <View style={styles.namePart}>
                <Text style={styles.name} numberOfLines={2}>
                  {restaurant.name}
                </Text>
                <Text style={styles.cuisine}>{restaurant.cuisineType}</Text>
              </View>
              <View style={styles.ratingPart}>
                {restaurant.googleRating && (
                  <View style={styles.googleRating}>
                    <Text style={styles.ratingNumber}>{restaurant.googleRating.toFixed(1)}</Text>
                    <Text style={styles.ratingStar}>★</Text>
                  </View>
                )}
                <PriceLevel level={restaurant.priceLevel} />
              </View>
            </View>

            <Text style={styles.address} numberOfLines={1}>
              {restaurant.address}
            </Text>

            {/* Plant-friendly badge */}
            {rating && (
              <View style={[styles.ratingBadge, { backgroundColor: rating.bg }]}>
                <Text style={[styles.ratingLabel, { color: rating.color }]}>{rating.label}</Text>
              </View>
            )}

            {/* No modifications state */}
            {!restaurant.hasModifications && (
              <Text style={styles.noModsNote}>
                No modification data yet — tap to request it.
              </Text>
            )}

            {/* CTA */}
            <TouchableOpacity
              style={[
                styles.ctaButton,
                !restaurant.hasModifications && styles.ctaButtonGray,
              ]}
              onPress={handleViewMenu}
              accessibilityRole="button"
              accessibilityLabel={`View menu for ${restaurant.name}`}
            >
              <Text
                style={[
                  styles.ctaText,
                  !restaurant.hasModifications && styles.ctaTextGray,
                ]}
              >
                {restaurant.hasModifications ? 'View Plant-Based Menu →' : 'View Menu →'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    bottom: 80, // sit above the tab bar
    left: Spacing.md,
    right: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  dismissButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    zIndex: 10,
    backgroundColor: Colors.creamDark,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissIcon: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  loadingState: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  content: {},
  photo: {
    width: '100%',
    height: 140,
    backgroundColor: Colors.creamDark,
  },
  details: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  namePart: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  name: {
    ...Typography.h3,
    marginBottom: 2,
  },
  cuisine: {
    ...Typography.caption,
    color: Colors.sage,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ratingPart: {
    alignItems: 'flex-end',
    gap: 2,
  },
  googleRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingNumber: {
    ...Typography.label,
    color: Colors.text,
  },
  ratingStar: {
    fontSize: 12,
    color: '#F4A01E',
  },
  price: {
    fontSize: 13,
  },
  priceFilled: {
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  priceEmpty: {
    color: Colors.border,
  },
  address: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
  },
  ratingBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  noModsNote: {
    ...Typography.bodySmall,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
  ctaButton: {
    backgroundColor: Colors.sage,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  ctaButtonGray: {
    backgroundColor: Colors.creamDark,
  },
  ctaText: {
    ...Typography.label,
    color: Colors.white,
    fontSize: 15,
  },
  ctaTextGray: {
    color: Colors.textSecondary,
  },
});
