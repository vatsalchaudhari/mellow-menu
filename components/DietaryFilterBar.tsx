import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { DietaryFilter } from '@/types';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

const FILTERS: { key: DietaryFilter; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'VEGAN', label: 'Vegan' },
  { key: 'VEGETARIAN', label: 'Vegetarian' },
  { key: 'VEGAN_MODIFIABLE', label: 'Vegan-Modifiable' },
];

interface Props {
  selected: DietaryFilter;
  onSelect: (filter: DietaryFilter) => void;
}

export function DietaryFilterBar({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      accessibilityRole="tablist"
    >
      {FILTERS.map((f) => {
        const isActive = selected === f.key;
        return (
          <TouchableOpacity
            key={f.key}
            style={[styles.pill, isActive && styles.pillActive]}
            onPress={() => onSelect(f.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Filter by ${f.label}`}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>{f.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  pillActive: {
    backgroundColor: Colors.sage,
    borderColor: Colors.sage,
  },
  label: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  labelActive: {
    color: Colors.white,
  },
});
