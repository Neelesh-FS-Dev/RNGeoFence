import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckInButton, ConfirmModal, StatusBanner } from '../components';
import {
  GEOFENCE_RADIUS_METERS,
  MAP_DELTA,
  OFFICE_LOCATION,
} from '../constants';
import { useAttendance, useLocation } from '../hooks';
import { formatDistance } from '../services/LocationService';
import { borderRadius, colors, shadows, spacing, typography } from '../theme';
import type { RootStackParamList } from '../navigation';

const OFFICE_COORDINATE = {
  latitude: OFFICE_LOCATION.latitude,
  longitude: OFFICE_LOCATION.longitude,
};

const mapStyle = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);

  const {
    coords,
    status,
    distance,
    insideGeofence,
    isAccurate,
    errorMessage,
    retry,
  } = useLocation();

  const { isCheckedIn, checkInStatus, checkOutStatus, checkIn, checkOut } =
    useAttendance();

  const [modal, setModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    icon: string;
    iconColor: string;
  }>({ visible: false, title: '', message: '', icon: '', iconColor: '' });

  const hideModal = useCallback(() => {
    setModal(prev => ({ ...prev, visible: false }));
  }, []);

  const handleCheckIn = useCallback(async () => {
    if (!coords || !insideGeofence) {
      return;
    }
    await checkIn(coords, distance ?? 0);
    if (checkInStatus !== 'error') {
      setModal({
        visible: true,
        title: 'Attendance Recorded',
        message: 'You have successfully checked in for today.',
        icon: 'checkmark-circle',
        iconColor: colors.success,
      });
    }
  }, [coords, insideGeofence, distance, checkIn, checkInStatus]);

  const handleCheckOut = useCallback(async () => {
    if (!coords) {
      return;
    }
    await checkOut(coords, distance ?? 0);
    if (checkOutStatus !== 'error') {
      setModal({
        visible: true,
        title: 'Checked Out',
        message: 'You have successfully checked out for today.',
        icon: 'log-out-outline',
        iconColor: colors.primary,
      });
    }
  }, [coords, distance, checkOut, checkOutStatus]);

  const mapRegion = useMemo(
    () =>
      coords
        ? {
            latitude: coords.latitude,
            longitude: coords.longitude,
            ...MAP_DELTA,
          }
        : { ...OFFICE_COORDINATE, ...MAP_DELTA },
    [coords],
  );

  const isError =
    status === 'permission_denied' ||
    status === 'permission_blocked' ||
    status === 'gps_disabled' ||
    status === 'error';

  const isLoading =
    status === 'idle' ||
    status === 'requesting_permission' ||
    status === 'acquiring';

  const indicatorColor = isError
    ? colors.error
    : isLoading
    ? colors.warning
    : insideGeofence
    ? colors.success
    : colors.warning;

  const indicatorBg = isError
    ? colors.errorLight
    : isLoading
    ? colors.warningLight
    : insideGeofence
    ? colors.successLight
    : colors.warningLight;

  const indicatorLabel = isError
    ? 'Error'
    : isLoading
    ? 'Locating'
    : insideGeofence
    ? 'In Zone'
    : 'Outside';

  const statusColor = insideGeofence ? colors.success : colors.warning;
  const accuracyColor = isAccurate ? colors.success : colors.warning;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>GeoFence</Text>
          <Text style={styles.headerSubtitle}>{OFFICE_LOCATION.title}</Text>
        </View>
        <View style={[styles.liveIndicator, { backgroundColor: indicatorBg }]}>
          <View style={[styles.liveDot, { backgroundColor: indicatorColor }]} />
          <Text
            style={[
              styles.liveText,
              { color: insideGeofence ? colors.successDark : indicatorColor },
            ]}
          >
            {indicatorLabel}
          </Text>
        </View>
      </View>

      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          region={mapRegion}
          showsUserLocation
          showsMyLocationButton={false}
          loadingEnabled
          customMapStyle={mapStyle}
        >
          <Marker
            coordinate={OFFICE_COORDINATE}
            title={OFFICE_LOCATION.title}
            description={`Geofence radius: ${GEOFENCE_RADIUS_METERS}m`}
            pinColor={colors.markerOffice}
          />
          <Circle
            center={OFFICE_COORDINATE}
            radius={GEOFENCE_RADIUS_METERS}
            fillColor={colors.geofenceFill}
            strokeColor={colors.geofenceStroke}
            strokeWidth={2}
          />
        </MapView>

        {distance !== null && !isError && !isLoading && (
          <View style={styles.distancePill}>
            <Text style={styles.distanceText}>{formatDistance(distance)} away</Text>
          </View>
        )}
      </View>

      <View
        style={[styles.content, { paddingBottom: insets.bottom + spacing.md }]}
      >
        {(isError || isLoading) && (
          <StatusBanner
            status={status}
            insideGeofence={insideGeofence}
            distance={distance}
            isAccurate={isAccurate}
            errorMessage={errorMessage}
            onRetry={retry}
          />
        )}

        {!isError && !isLoading && (
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="location" size={16} color={statusColor} />
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={[styles.infoValue, { color: statusColor }]}>
                {insideGeofence ? 'Inside Zone' : 'Outside Zone'}
              </Text>
            </View>
            <View style={styles.infoSeparator} />
            <View style={styles.infoItem}>
              <Ionicons name="navigate" size={16} color={colors.gray500} />
              <Text style={styles.infoLabel}>Distance</Text>
              <Text style={styles.infoValue}>
                {distance !== null ? formatDistance(distance) : '...'}
              </Text>
            </View>
            <View style={styles.infoSeparator} />
            <View style={styles.infoItem}>
              <Ionicons name="cellular" size={16} color={accuracyColor} />
              <Text style={styles.infoLabel}>Accuracy</Text>
              <Text style={[styles.infoValue, { color: accuracyColor }]}>
                {isAccurate ? 'Good' : 'Low'}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.checkInRow}>
          <CheckInButton
            insideGeofence={insideGeofence}
            isCheckedIn={isCheckedIn}
            checkInStatus={checkInStatus}
            checkOutStatus={checkOutStatus}
            isAccurate={isAccurate}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
          />
        </View>

        <TouchableOpacity
          style={styles.historyRow}
          onPress={() => navigation.navigate('AttendanceHistory')}
          activeOpacity={0.7}
        >
          <Text style={styles.historyLink}>View Attendance History</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ConfirmModal
        visible={modal.visible}
        title={modal.title}
        message={modal.message}
        icon={modal.icon}
        iconColor={modal.iconColor}
        onDismiss={hideModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.gray900,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.gray500,
    marginTop: 2,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    gap: 6,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  liveText: {
    ...typography.captionBold,
  },
  mapContainer: {
    height: '45%',
    borderRadius: borderRadius.xl,
    marginHorizontal: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  map: {
    ...StyleSheet.absoluteFill,
  },
  distancePill: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    backgroundColor: colors.glassBg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.sm,
  },
  distanceText: {
    ...typography.captionBold,
    color: colors.gray700,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    justifyContent: 'space-between',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoSeparator: {
    width: 1,
    height: 28,
    backgroundColor: colors.gray200,
  },
  infoLabel: {
    ...typography.small,
    color: colors.gray500,
    marginBottom: 2,
  },
  infoValue: {
    ...typography.captionBold,
    color: colors.gray800,
  },
  checkInRow: {
    alignItems: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  historyLink: {
    ...typography.bodyBold,
    color: colors.primary,
    paddingVertical: spacing.md,
  },
});
