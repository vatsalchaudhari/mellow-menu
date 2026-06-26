import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Share,
  Alert,
} from 'react-native';
import { SavedOrder } from '@/types';
import { useSavedOrders } from '@/hooks/useSavedOrders';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

function formatShareText(order: SavedOrder): string {
  const mod = order.modificationInstructions
    ? `\nHow to order: ${order.modificationInstructions}`
    : '';
  return `${order.restaurantName} — ${order.menuItemName}${mod}`;
}

function SavedOrderCard({
  order,
  onDelete,
  onShare,
}: {
  order: SavedOrder;
  onDelete: (id: string) => void;
  onShare: (order: SavedOrder) => void;
}) {
  const date = new Date(order.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitles}>
          <Text style={styles.restaurantName}>{order.restaurantName}</Text>
          <Text style={styles.itemName}>{order.menuItemName}</Text>
        </View>
        <Text style={styles.date}>{date}</Text>
      </View>

      {order.modificationInstructions && (
        <View style={styles.modBlock}>
          <Text style={styles.modLabel}>How to order:</Text>
          <Text style={styles.modText}>{order.modificationInstructions}</Text>
        </View>
      )}

      {order.customNotes ? (
        <Text style={styles.customNotes}>{order.customNotes}</Text>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.shareButton}
          onPress={() => onShare(order)}
          accessibilityRole="button"
          accessibilityLabel={`Share order from ${order.restaurantName}`}
        >
          <Text style={styles.shareButtonText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(order.id)}
          accessibilityRole="button"
          accessibilityLabel={`Delete order from ${order.restaurantName}`}
        >
          <Text style={styles.deleteButtonText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function SavedOrdersScreen() {
  const { savedOrders, isLoading, deleteOrder } = useSavedOrders();

  async function handleShare(order: SavedOrder) {
    try {
      await Share.share({ message: formatShareText(order) });
    } catch {
      // Share dialog dismissed — no action needed
    }
  }

  function handleDelete(id: string) {
    Alert.alert('Remove saved order?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteOrder(id) },
    ]);
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading saved orders…</Text>
      </View>
    );
  }

  if (savedOrders.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyEmoji}>🌿</Text>
        <Text style={styles.emptyTitle}>No saved orders yet</Text>
        <Text style={styles.emptySubtitle}>
          Tap "Save Order" on any menu item to build your go-to list.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={savedOrders}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <SavedOrderCard order={item} onDelete={handleDelete} onShare={handleShare} />
      )}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textMuted,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.h2,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  cardTitles: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  restaurantName: {
    ...Typography.caption,
    color: Colors.sage,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  itemName: {
    ...Typography.h3,
    fontSize: 17,
  },
  date: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
  modBlock: {
    backgroundColor: Colors.cream,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  modLabel: {
    ...Typography.caption,
    fontWeight: '700',
    color: Colors.sageDark,
    marginBottom: 2,
  },
  modText: {
    ...Typography.bodySmall,
    lineHeight: 18,
  },
  customNotes: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  shareButton: {
    flex: 1,
    backgroundColor: Colors.sage,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  shareButtonText: {
    ...Typography.label,
    color: Colors.white,
  },
  deleteButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  deleteButtonText: {
    ...Typography.label,
    color: Colors.textSecondary,
  },
});
