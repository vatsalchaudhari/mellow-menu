import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { MenuItem, DietaryFilter } from '@/types';
import { MenuItemCard } from '@/components/MenuItemCard';
import { DietaryFilterBar } from '@/components/DietaryFilterBar';
import { useSavedOrders } from '@/hooks/useSavedOrders';
import { fetchRestaurantById, fetchMenuItems } from '@/lib/restaurantService';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isOrderSaved } = useSavedOrders();

  const [restaurantName, setRestaurantName] = useState('');
  const [cuisineType, setCuisineType] = useState('');
  const [address, setAddress] = useState('');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<DietaryFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [hasModifications, setHasModifications] = useState(false);

  // Load restaurant summary on mount
  useEffect(() => {
    async function loadRestaurant() {
      const r = await fetchRestaurantById(id);
      if (r) {
        setRestaurantName(r.name);
        setCuisineType(r.cuisineType);
        setAddress(r.address);
        setHasModifications(r.hasModifications);
      }
    }
    loadRestaurant();
  }, [id]);

  // Load menu items when filter changes
  useEffect(() => {
    loadMenu(activeFilter);
  }, [id, activeFilter]);

  const loadMenu = useCallback(async (filter: DietaryFilter) => {
    setIsLoading(true);
    const items = await fetchMenuItems(id, filter);
    setMenuItems(items);
    setIsLoading(false);
  }, [id]);

  function handleItemPress(item: MenuItem) {
    router.push({
      pathname: '/menu-item/[id]',
      params: { id: item.id, restaurantId: id },
    });
  }

  function handleFilterChange(filter: DietaryFilter) {
    setActiveFilter(filter);
  }

  return (
    <>
      <Stack.Screen options={{ title: restaurantName || 'Menu' }} />
      <View style={styles.container}>
        {/* Restaurant header */}
        <View style={styles.restaurantHeader}>
          {cuisineType ? (
            <Text style={styles.cuisineType}>{cuisineType}</Text>
          ) : null}
          {address ? (
            <Text style={styles.address}>{address}</Text>
          ) : null}
        </View>

        <DietaryFilterBar selected={activeFilter} onSelect={handleFilterChange} />

        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={Colors.sage} />
          </View>
        ) : !hasModifications && menuItems.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.noModsEmoji}>🌱</Text>
            <Text style={styles.noModsTitle}>No modification data yet</Text>
            <Text style={styles.noModsBody}>
              We haven't curated this restaurant's menu yet.
              Check back soon or request it below.
            </Text>
            <TouchableOpacity style={styles.requestButton} accessibilityRole="button">
              <Text style={styles.requestButtonText}>Request This Restaurant</Text>
            </TouchableOpacity>
          </View>
        ) : menuItems.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.emptyTitle}>
              No {activeFilter === 'ALL' ? '' : activeFilter.toLowerCase().replace('_', '-')} items found
            </Text>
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
            data={menuItems}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MenuItemCard
                item={item}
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
    gap: Spacing.sm,
  },
  noModsEmoji: {
    fontSize: 40,
    marginBottom: Spacing.xs,
  },
  noModsTitle: {
    ...Typography.h3,
    textAlign: 'center',
  },
  noModsBody: {
    ...Typography.bodySmall,
    textAlign: 'center',
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  requestButton: {
    backgroundColor: Colors.sage,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
  },
  requestButtonText: {
    ...Typography.label,
    color: Colors.white,
  },
  emptyTitle: {
    ...Typography.h3,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    textAlign: 'center',
    lineHeight: 18,
  },
  clearButton: {
    borderWidth: 1.5,
    borderColor: Colors.sage,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.sm,
  },
  clearButtonText: {
    ...Typography.label,
    color: Colors.sage,
  },
});
