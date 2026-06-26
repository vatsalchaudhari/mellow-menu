import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { MenuItem, DietaryFilter, DietaryTag } from '@/types';
import { MenuItemCard } from '@/components/MenuItemCard';
import { DietaryFilterBar } from '@/components/DietaryFilterBar';
import { useSavedOrders } from '@/hooks/useSavedOrders';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';
import restaurantsData from '@/data/restaurants.json';

const FILTER_TAGS: Record<Exclude<DietaryFilter, 'ALL'>, DietaryTag> = {
  VEGAN: 'VEGAN',
  VEGETARIAN: 'VEGETARIAN',
  VEGAN_MODIFIABLE: 'VEGAN_MODIFIABLE',
};

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<DietaryFilter>('ALL');
  const { isOrderSaved } = useSavedOrders();

  const restaurant = useMemo(
    () => restaurantsData.find((r) => r.id === id) ?? null,
    [id]
  );

  const filteredItems = useMemo(() => {
    if (!restaurant) return [];
    const items = restaurant.menuItems.filter((i) => i.isAvailable);
    if (activeFilter === 'ALL') return items;
    const tag = FILTER_TAGS[activeFilter];
    return items.filter((i) => i.dietaryTags.includes(tag));
  }, [restaurant, activeFilter]);

  if (!restaurant) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Restaurant not found.</Text>
      </View>
    );
  }

  function handleItemPress(item: MenuItem) {
    router.push({
      pathname: '/menu-item/[id]',
      params: { id: item.id, restaurantId: restaurant!.id },
    });
  }

  return (
    <>
      <Stack.Screen options={{ title: restaurant.name }} />
      <View style={styles.container}>
        <View style={styles.restaurantHeader}>
          <Text style={styles.cuisineType}>{restaurant.cuisineType}</Text>
          <Text style={styles.address}>{restaurant.address}</Text>
        </View>

        <DietaryFilterBar selected={activeFilter} onSelect={setActiveFilter} />

        {filteredItems.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.emptyTitle}>No {activeFilter.toLowerCase()} items found</Text>
            <Text style={styles.emptySubtitle}>
              Try the "Vegan-Modifiable" filter — there may be dishes you can customize.
            </Text>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setActiveFilter('ALL')}
              accessibilityRole="button"
            >
              <Text style={styles.clearButtonText}>Show all items</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MenuItemCard
                item={item as MenuItem}
                onPress={handleItemPress}
                isSaved={isOrderSaved(item.id)}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  restaurantHeader: {
    backgroundColor: Colors.cream,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  cuisineType: {
    ...Typography.label,
    color: Colors.sage,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  address: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  listContent: {
    paddingVertical: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    ...Typography.h3,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: Spacing.lg,
  },
  clearButton: {
    borderWidth: 1.5,
    borderColor: Colors.sage,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  clearButtonText: {
    ...Typography.label,
    color: Colors.sage,
  },
  errorText: {
    ...Typography.body,
    color: Colors.textMuted,
  },
});
