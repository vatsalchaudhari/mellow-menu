import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedOrder } from '@/types';

const STORAGE_KEY = 'mellow_menu_saved_orders';

export function useSavedOrders() {
  const [savedOrders, setSavedOrders] = useState<SavedOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        setSavedOrders(JSON.parse(raw));
      }
    } catch {
      // Storage read failure is non-fatal; start with empty list
    } finally {
      setIsLoading(false);
    }
  }

  async function persistOrders(orders: SavedOrder[]) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Storage write failure is non-fatal; in-memory state is still updated
    }
  }

  const saveOrder = useCallback(
    async (order: Omit<SavedOrder, 'id' | 'createdAt'>) => {
      const newOrder: SavedOrder = {
        ...order,
        id: `so-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      const updated = [newOrder, ...savedOrders];
      setSavedOrders(updated);
      await persistOrders(updated);
      return newOrder;
    },
    [savedOrders]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      const updated = savedOrders.filter((o) => o.id !== orderId);
      setSavedOrders(updated);
      await persistOrders(updated);
    },
    [savedOrders]
  );

  const isOrderSaved = useCallback(
    (menuItemId: string) => savedOrders.some((o) => o.menuItemId === menuItemId),
    [savedOrders]
  );

  return { savedOrders, isLoading, saveOrder, deleteOrder, isOrderSaved };
}
