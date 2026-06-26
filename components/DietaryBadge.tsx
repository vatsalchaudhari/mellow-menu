import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DietaryTag } from '@/types';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

const BADGE_CONFIG: Record<
  DietaryTag,
  { label: string; color: string; bg: string } | null
> = {
  VEGAN: { label: 'Vegan', color: Colors.vegan, bg: Colors.veganBg },
  VEGETARIAN: { label: 'Vegetarian', color: Colors.vegetarian, bg: Colors.vegetarianBg },
  VEGAN_MODIFIABLE: { label: 'Vegan-Modifiable', color: Colors.modifiable, bg: Colors.modifiableBg },
  VEGETARIAN_MODIFIABLE: { label: 'Veg-Modifiable', color: Colors.vegetarian, bg: Colors.vegetarianBg },
  NONE: null,
};

interface Props {
  tag: DietaryTag;
  size?: 'sm' | 'md';
}

export function DietaryBadge({ tag, size = 'md' }: Props) {
  const config = BADGE_CONFIG[tag];
  if (!config) return null;

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, size === 'sm' && styles.badgeSm]}>
      <Text style={[styles.label, { color: config.color }, size === 'sm' && styles.labelSm]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    ...Typography.caption,
    fontWeight: '600',
  },
  labelSm: {
    fontSize: 10,
  },
});
