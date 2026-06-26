import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapPin, MapRegion, Restaurant, SF_REGION } from '@/types';
import { fetchMapPins, fetchRestaurantByPlaceId } from '@/lib/restaurantService';
import { geocodeAddress } from '@/lib/googlePlaces';
import { RestaurantBottomSheet } from '@/components/RestaurantBottomSheet';
import { Colors, Spacing, Radius, Typography } from '@/constants/theme';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);

  const [pins, setPins] = useState<MapPin[]>([]);
  const [pinsLoading, setPinsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Bottom sheet state
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [sheetLoading, setSheetLoading] = useState(false);

  // Load all pins on mount
  useEffect(() => {
    loadPins();
  }, []);

  async function loadPins() {
    setPinsLoading(true);
    const data = await fetchMapPins();
    setPins(data);
    setPinsLoading(false);
  }

  // "Near Me" button
  async function handleNearMe() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    animateTo({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
  }

  // Zip / neighborhood search
  async function handleSearch() {
    const q = searchQuery.trim();
    if (!q) return;
    Keyboard.dismiss();
    setIsSearching(true);
    const coords = await geocodeAddress(q);
    setIsSearching(false);
    if (coords) {
      animateTo({ latitude: coords.lat, longitude: coords.lng });
    }
  }

  function animateTo(coords: { latitude: number; longitude: number }) {
    mapRef.current?.animateToRegion(
      {
        ...coords,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      },
      600
    );
  }

  // Tap a map pin
  const handlePinPress = useCallback(async (pin: MapPin) => {
    setSheetLoading(true);
    setSelectedRestaurant(null); // open sheet in loading state
    const restaurant = await fetchRestaurantByPlaceId(pin.placeId);
    setSelectedRestaurant(restaurant);
    setSheetLoading(false);
  }, []);

  const handleSheetDismiss = useCallback(() => {
    setSelectedRestaurant(null);
    setSheetLoading(false);
  }, []);

  const greenPins = pins.filter((p) => p.status === 'green');
  const grayPins = pins.filter((p) => p.status === 'gray');

  return (
    <View style={styles.container}>
      {/* Full-screen map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={SF_REGION as Region}
        showsUserLocation
        showsMyLocationButton={false}
        mapType={Platform.OS === 'ios' ? 'standard' : 'standard'}
        customMapStyle={mapStyle}
        onPress={handleSheetDismiss}
      >
        {/* Gray pins — restaurants without modification data */}
        {grayPins.map((pin) => (
          <Marker
            key={pin.placeId}
            coordinate={{ latitude: pin.lat, longitude: pin.lng }}
            onPress={() => handlePinPress(pin)}
            anchor={{ x: 0.5, y: 1 }}
          >
            <View style={[styles.pin, styles.pinGray]}>
              <Text style={styles.pinLeaf}>🍴</Text>
            </View>
          </Marker>
        ))}

        {/* Green pins — restaurants with verified modifications (rendered on top) */}
        {greenPins.map((pin) => (
          <Marker
            key={pin.placeId}
            coordinate={{ latitude: pin.lat, longitude: pin.lng }}
            onPress={() => handlePinPress(pin)}
            anchor={{ x: 0.5, y: 1 }}
            zIndex={1}
          >
            <View style={[styles.pin, styles.pinGreen]}>
              <Text style={styles.pinLeaf}>🌿</Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Search bar overlay */}
      <View style={[styles.searchOverlay, { top: insets.top + Spacing.sm }]}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Zip code or neighborhood…"
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
            accessibilityLabel="Search by zip code or neighborhood"
          />
          {isSearching ? (
            <ActivityIndicator size="small" color={Colors.sage} style={styles.searchSpinner} />
          ) : searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Clear search">
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Near Me + legend */}
      <View style={[styles.controlsOverlay, { bottom: insets.bottom + 100 }]}>
        <TouchableOpacity
          style={styles.nearMeButton}
          onPress={handleNearMe}
          accessibilityRole="button"
          accessibilityLabel="Show restaurants near my location"
        >
          <Text style={styles.nearMeIcon}>📍</Text>
          <Text style={styles.nearMeText}>Near Me</Text>
        </TouchableOpacity>

        <View style={styles.legend}>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: Colors.sage }]} />
            <Text style={styles.legendText}>Has modifications</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: Colors.textMuted }]} />
            <Text style={styles.legendText}>Listed, no data yet</Text>
          </View>
        </View>
      </View>

      {/* Pin count badge */}
      {!pinsLoading && pins.length > 0 && (
        <View style={[styles.countBadge, { top: insets.top + 80 }]}>
          <Text style={styles.countText}>
            {greenPins.length} with mods · {pins.length} total
          </Text>
        </View>
      )}

      {/* Bottom sheet — restaurant summary */}
      <RestaurantBottomSheet
        restaurant={selectedRestaurant}
        isLoading={sheetLoading}
        onDismiss={handleSheetDismiss}
      />
    </View>
  );
}

// Subtle map style — mutes POI noise so restaurant pins stand out
const mapStyle = [
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  // ── Search bar ──
  searchOverlay: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  searchInput: {
    ...Typography.body,
    flex: 1,
    paddingVertical: 0,
  },
  searchSpinner: {
    marginLeft: Spacing.sm,
  },
  clearIcon: {
    fontSize: 14,
    color: Colors.textMuted,
    paddingLeft: Spacing.sm,
    paddingVertical: 2,
  },
  // ── Near Me + legend ──
  controlsOverlay: {
    position: 'absolute',
    right: Spacing.md,
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  nearMeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    gap: 6,
  },
  nearMeIcon: {
    fontSize: 16,
  },
  nearMeText: {
    ...Typography.label,
    color: Colors.text,
  },
  legend: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 4,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  // ── Pins ──
  pin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  pinGreen: {
    backgroundColor: Colors.sage,
  },
  pinGray: {
    backgroundColor: Colors.textMuted,
  },
  pinLeaf: {
    fontSize: 16,
  },
  // ── Count badge ──
  countBadge: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  countText: {
    ...Typography.caption,
    color: Colors.white,
    fontWeight: '600',
  },
});
