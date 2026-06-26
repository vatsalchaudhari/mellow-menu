import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MenuItem } from '@/types';
import { DietaryBadge } from './DietaryBadge';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

interface Props {
  item: MenuItem;
  onPress: (item: MenuItem) => void;
  isSaved?: boolean;
}

export function MenuItemCard({ item, onPress, isSaved = false }: Props) {
  const primaryMod = item.modifications[0] ?? null;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, $${item.price}. ${item.dietaryTags.join(', ')}`}
      activeOpacity={0.75}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.price}>${item.price}</Text>
          {isSaved && (
            <Text style={styles.savedDot} accessibilityLabel="Saved">
              ●
            </Text>
          )}
        </View>
      </View>

      <View style={styles.tagsRow}>
        {item.dietaryTags.map((tag) => (
          <View key={tag} style={styles.tagSpacer}>
            <DietaryBadge tag={tag} size="sm" />
          </View>
        ))}
      </View>

      {primaryMod && (
        <View style={styles.modPreview}>
          <Text style={styles.modPreviewLabel}>
            {primaryMod.confidence === 'confirmed' ? '✓ Confirmed mod:' : '~ Suggested mod:'}
          </Text>
          <Text style={styles.modPreviewText} numberOfLines={1}>
            {primaryMod.instructions}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  titleBlock: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  name: {
    ...Typography.h3,
    fontSize: 16,
    marginBottom: 3,
  },
  description: {
    ...Typography.bodySmall,
    lineHeight: 18,
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  price: {
    ...Typography.price,
  },
  savedDot: {
    color: Colors.sage,
    fontSize: 10,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: Spacing.sm,
  },
  tagSpacer: {
    marginRight: 4,
  },
  modPreview: {
    backgroundColor: Colors.cream,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
  },
  modPreviewLabel: {
    ...Typography.caption,
    fontWeight: '700',
    marginBottom: 2,
    color: Colors.sageDark,
  },
  modPreviewText: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
});
