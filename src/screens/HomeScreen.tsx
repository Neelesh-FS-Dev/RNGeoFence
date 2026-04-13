import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckInButton,
  ConfirmModal,
  StatusBanner,
  SummaryCard,
} from '../components';
import {
  GEOFENCE_RADIUS_METERS,
  MAP_DELTA,
  OFFICE_LOCATION,
} from '../constants';
import { useAttendance, useLocation } from '../hooks';
import { formatDistance } from '../services/LocationService';
import { formatDuration, getTotalDurationMs } from '../services/StorageService';
import { borderRadius, shadows, spacing, typography, useTheme } from '../theme';
import type { RootStackParamList } from '../navigation';

const OFFICE_COORDINATE = {
  latitude: OFFICE_LOCATION.latitude,
  longitude: OFFICE_LOCATION.longitude,
};

const lightMapStyle = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  {
    featureType: 'administrative',
    elementType: 'geometry',
    stylers: [{ color: '#757575' }],
  },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  {
    featureType: 'road',
    elementType: 'geometry.fill',
    stylers: [{ color: '#2c2c2c' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#212121' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.fill',
    stylers: [{ color: '#3c3c3c' }],
  },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#000000' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#3d3d3d' }],
  },
];

export default function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { colors, isDark } = useTheme();

  const {
    coords,
    status,
    distance,
    insideGeofence,
    isAccurate,
    errorMessage,
    retry,
  } = useLocation();

  const {
    records,
    isCheckedIn,
    checkInStatus,
    checkOutStatus,
    checkIn,
    checkOut,
  } = useAttendance();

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
  }, [
    coords,
    insideGeofence,
    distance,
    checkIn,
    checkInStatus,
    colors.success,
  ]);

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
  }, [coords, distance, checkOut, checkOutStatus, colors.primary]);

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

  // --- Dashboard summary data ---
  const todayKey = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const todayRecord = useMemo(
    () => records.find(r => r.id === todayKey),
    [records, todayKey],
  );

  const todayDurationMs = todayRecord ? getTotalDurationMs(todayRecord) : 0;
  const todaySessions = todayRecord?.sessions.length ?? 0;

  const totalDays = records.length;
  const totalDurationMs = useMemo(
    () => records.reduce((sum, r) => sum + getTotalDurationMs(r), 0),
    [records],
  );

  const todayStatusLabel = isCheckedIn
    ? 'Active'
    : todaySessions > 0
    ? 'Done'
    : 'Idle';

  const todayStatusColor = isCheckedIn
    ? colors.success
    : todaySessions > 0
    ? colors.primary
    : colors.gray400;

  const todayStatusBg = isCheckedIn
    ? colors.successSoft
    : todaySessions > 0
    ? colors.primarySoft
    : 'rgba(148,163,184,0.10)';

  const zoneStatusLabel = insideGeofence ? 'In Zone' : 'Outside';
  const zoneStatusColor = insideGeofence ? colors.success : colors.warning;
  const zoneStatusBg = insideGeofence
    ? colors.successSoft
    : 'rgba(245,158,11,0.10)';

  // --- Location status indicators ---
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

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, backgroundColor: colors.gray50 },
      ]}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.white,
            borderBottomColor: colors.gray200,
          },
        ]}
      >
        <View>
          <Text style={[styles.headerTitle, { color: colors.gray900 }]}>
            GeoFence
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.gray500 }]}>
            {OFFICE_LOCATION.title}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View
            style={[styles.liveIndicator, { backgroundColor: indicatorBg }]}
          >
            <View
              style={[styles.liveDot, { backgroundColor: indicatorColor }]}
            />
            <Text
              style={[
                styles.liveText,
                { color: insideGeofence ? colors.successDark : indicatorColor },
              ]}
            >
              {indicatorLabel}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.profileButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name="person-circle-outline"
              size={28}
              color={colors.gray600}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <SummaryCard
            icon="pulse"
            label="Today"
            value={todayStatusLabel}
            iconColor={todayStatusColor}
            iconBg={todayStatusBg}
          />
          <SummaryCard
            icon="calendar"
            label="Total Days"
            value={String(totalDays)}
            iconColor={colors.primary}
            iconBg={colors.primarySoft}
          />
          <SummaryCard
            icon="time"
            label="Total"
            value={totalDurationMs > 0 ? formatDuration(totalDurationMs) : '0m'}
            iconColor={colors.primaryDark}
            iconBg={colors.primarySoft}
          />
          <SummaryCard
            icon="location"
            label="Zone"
            value={zoneStatusLabel}
            iconColor={zoneStatusColor}
            iconBg={zoneStatusBg}
          />
        </View>

        {/* Map */}
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            region={mapRegion}
            showsUserLocation
            showsMyLocationButton={false}
            loadingEnabled
            customMapStyle={isDark ? darkMapStyle : lightMapStyle}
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
            <View
              style={[
                styles.distancePill,
                {
                  backgroundColor: colors.glassBg,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Text style={[styles.distanceText, { color: colors.gray700 }]}>
                {formatDistance(distance)} away
              </Text>
            </View>
          )}
        </View>

        {/* Status / Info */}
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
          <View style={[styles.infoRow, { backgroundColor: colors.white }]}>
            <View style={styles.infoItem}>
              <Ionicons
                name="location"
                size={16}
                color={insideGeofence ? colors.success : colors.warning}
              />
              <Text style={[styles.infoLabel, { color: colors.gray500 }]}>
                Status
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: insideGeofence ? colors.success : colors.warning },
                ]}
              >
                {insideGeofence ? 'Inside Zone' : 'Outside Zone'}
              </Text>
            </View>
            <View
              style={[
                styles.infoSeparator,
                { backgroundColor: colors.gray200 },
              ]}
            />
            <View style={styles.infoItem}>
              <Ionicons name="navigate" size={16} color={colors.gray500} />
              <Text style={[styles.infoLabel, { color: colors.gray500 }]}>
                Distance
              </Text>
              <Text style={[styles.infoValue, { color: colors.gray800 }]}>
                {distance !== null ? formatDistance(distance) : '...'}
              </Text>
            </View>
            <View
              style={[
                styles.infoSeparator,
                { backgroundColor: colors.gray200 },
              ]}
            />
            <View style={styles.infoItem}>
              <Ionicons
                name="cellular"
                size={16}
                color={isAccurate ? colors.success : colors.warning}
              />
              <Text style={[styles.infoLabel, { color: colors.gray500 }]}>
                Accuracy
              </Text>
              <Text
                style={[
                  styles.infoValue,
                  { color: isAccurate ? colors.success : colors.warning },
                ]}
              >
                {isAccurate ? 'Good' : 'Low'}
              </Text>
            </View>
          </View>
        )}

        {/* Check In / Out */}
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

        {/* History Link */}
        <TouchableOpacity
          style={styles.historyRow}
          onPress={() => navigation.navigate('AttendanceHistory')}
          activeOpacity={0.7}
        >
          <Text style={[styles.historyLink, { color: colors.primary }]}>
            View Attendance History
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
      </ScrollView>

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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    ...typography.h2,
  },
  headerSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  profileButton: {
    padding: spacing.xs,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  mapContainer: {
    height: 350,
    borderRadius: borderRadius.xl,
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    ...shadows.sm,
  },
  distanceText: {
    ...typography.captionBold,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
    ...shadows.sm,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  infoSeparator: {
    width: 1,
    height: 28,
  },
  infoLabel: {
    ...typography.small,
    marginBottom: 2,
  },
  infoValue: {
    ...typography.captionBold,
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
    paddingVertical: spacing.sm,
  },
});
