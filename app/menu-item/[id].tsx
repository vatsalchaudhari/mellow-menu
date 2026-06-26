import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  StyleSheet,
  Alert,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { MenuItem, Modification } from '@/types';
import { DietaryBadge } from '@/components/DietaryBadge';
import { useSavedOrders } from '@/hooks/useSavedOrders';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';
import restaurantsData from '@/data/restaurants.json';

function ConfidencePill({ mod }: { mod: Modification }) {
  const isConfirmed = mod.confidence === 'confirmed';
  return (
    <View
      style={[
        styles.confidencePill,
        {
          backgroundColor: isConfirmed ? Colors.confirmedBg : Colors.suggestedBg,
        },
      ]}
    >
      <Text
        style={[
          styles.confidenceText,
          { color: isConfirmed ? Colors.confirmed : Colors.suggested },
        ]}
      >
        {isConfirmed ? '✓ Confirmed by curator' : '~ AI-suggested — verify with server'}
      </Text>
    </View>
  );
}

export default function MenuItemScreen() {
  const { id, restaurantId } = useLocalSearchParams<{ id: string; restaurantId: string }>();
  const { saveOrder, deleteOrder, isOrderSaved, savedOrders } = useSavedOrders();
  const [saving, setSaving] = useState(false);

  const restaurant = useMemo(
    () => restaurantsData.find((r) => r.id === restaurantId) ?? null,
    [restaurantId]
  );

  const item: MenuItem | null = useMemo(
    () =>
      restaurant?.menuItems.find((i) => i.id === id) as MenuItem | null ?? null,
    [restaurant, id]
  );

  const saved = isOrderSaved(id);
  const savedOrderId = useMemo(
    () => savedOrders.find((o) => o.menuItemId === id)?.id ?? null,
    [savedOrders, id]
  );

  if (!item || !restaurant) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Item not found.</Text>
      </View>
    );
  }

  const primaryMod: Modification | null = item.modifications[0] ?? null;

  async function handleSaveToggle() {
    if (saving) return;
    setSaving(true);
    try {
      if (saved && savedOrderId) {
        await deleteOrder(savedOrderId);
      } else {
        await saveOrder({
          menuItemId: item!.id,
          restaurantId: restaurant!.id,
          restaurantName: restaurant!.name,
          menuItemName: item!.name,
          modificationId: primaryMod?.id ?? null,
          modificationInstructions: primaryMod?.instructions ?? null,
          customNotes: '',
        });
      }
    } catch {
      Alert.alert('Error', 'Could not save this order. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleShare() {
    const mod = primaryMod ? `\nHow to order: ${primaryMod.instructions}` : '';
    const text = `${restaurant!.name} — ${item!.name}${mod}`;
    try {
      await Share.share({ message: text });
    } catch {
      // Share dialog dismissed
    }
  }

  return (
    <>
      <Stack.Screen options={{ title: item.name }} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Item header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>${item.price}</Text>
          </View>
          <Text style={styles.section}>{item.section} · {restaurant.name}</Text>
          <Text style={styles.description}>{item.description}</Text>

          <View style={styles.tags}>
            {item.dietaryTags.map((tag) => (
              <DietaryBadge key={tag} tag={tag} />
            ))}
          </View>
        </View>

        {/* Modification section */}
        <View style={styles.section_block}>
          <Text style={styles.sectionTitle}>How to Order Plant-Based</Text>

          {primaryMod ? (
            <View style={styles.modCard}>
              <ConfidencePill mod={primaryMod} />

              <Text style={styles.modInstructions}>{primaryMod.instructions}</Text>

              {primaryMod.omit.length > 0 && (
                <View style={styles.modDetail}>
                  <Text style={styles.modDetailLabel}>Remove</Text>
                  {primaryMod.omit.map((o) => (
                    <Text key={o} style={styles.modDetailItem}>
                      • {o}
                    </Text>
                  ))}
                </View>
              )}

              {primaryMod.substitute.length > 0 && (
                <View style={styles.modDetail}>
                  <Text style={styles.modDetailLabel}>Ask for instead</Text>
                  {primaryMod.substitute.map((s) => (
                    <Text key={s} style={styles.modDetailItem}>
                      • {s}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <View style={styles.noModCard}>
              <Text style={styles.noModText}>
                We don't have a modification for this item yet.
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.saveButton, saved && styles.saveButtonSaved]}
            onPress={handleSaveToggle}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove from saved orders' : 'Save this order'}
          >
            <Text style={[styles.saveButtonText, saved && styles.saveButtonTextSaved]}>
              {saved ? '🌿 Saved' : 'Save Order'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Share this order"
          >
            <Text style={styles.shareButtonText}>Share</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.verifiedNote}>
          Last verified: {item.lastVerifiedAt}
        </Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...Typography.body,
    color: Colors.textMuted,
  },
  header: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  name: {
    ...Typography.h2,
    flex: 1,
    marginRight: Spacing.sm,
  },
  price: {
    ...Typography.price,
    fontSize: 18,
  },
  section: {
    ...Typography.caption,
    color: Colors.sage,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  description: {
    ...Typography.body,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  section_block: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
  },
  modCard: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  confidencePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: Spacing.sm,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modInstructions: {
    ...Typography.body,
    lineHeight: 22,
    marginBottom: Spacing.md,
  },
  modDetail: {
    marginTop: Spacing.sm,
  },
  modDetailLabel: {
    ...Typography.label,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
    marginBottom: 4,
  },
  modDetailItem: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  noModCard: {
    backgroundColor: Colors.creamDark,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  noModText: {
    ...Typography.body,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: Colors.white,
    marginBottom: Spacing.sm,
  },
  saveButton: {
    flex: 2,
    backgroundColor: Colors.sage,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  saveButtonSaved: {
    backgroundColor: Colors.veganBg,
    borderWidth: 1.5,
    borderColor: Colors.sage,
  },
  saveButtonText: {
    ...Typography.label,
    color: Colors.white,
    fontSize: 15,
  },
  saveButtonTextSaved: {
    color: Colors.sageDark,
  },
  shareButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  shareButtonText: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
  verifiedNote: {
    ...Typography.caption,
    textAlign: 'center',
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },
});
