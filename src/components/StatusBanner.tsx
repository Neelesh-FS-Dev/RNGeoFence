import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { formatDistance } from '../services/LocationService';
import { LocationStatus } from '../types';
import Button from './Button';
import { borderRadius, colors, shadows, spacing, typography } from '../theme';

interface Props {
  status: LocationStatus;
  insideGeofence: boolean;
  distance: number | null;
  isAccurate: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

const openSettings = () => Linking.openSettings();

function PulseDot({ color }: { color: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 2.2,
            duration: 1000,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 1000,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [scale, opacity]);

  return (
    <View style={styles.dotWrapper}>
      <Animated.View
        style={[
          styles.dotPulse,
          { backgroundColor: color, transform: [{ scale }], opacity },
        ]}
      />
      <View style={[styles.dot, { backgroundColor: color }]} />
    </View>
  );
}

export default function StatusBanner({
  status,
  insideGeofence,
  distance,
  isAccurate,
  errorMessage,
  onRetry,
}: Props) {
  // Error / Permission States
  if (
    status === 'permission_denied' ||
    status === 'permission_blocked' ||
    status === 'gps_disabled' ||
    status === 'error'
  ) {
    const showSettings =
      status === 'permission_denied' ||
      status === 'permission_blocked' ||
      status === 'gps_disabled';

    const title =
      status === 'permission_denied'
        ? 'Permission Denied'
        : status === 'permission_blocked'
        ? 'Permission Blocked'
        : status === 'gps_disabled'
        ? 'GPS Disabled'
        : 'Location Error';

    return (
      <View style={[styles.card, styles.errorCard]}>
        <View style={styles.row}>
          <Ionicons
            name={
              status === 'gps_disabled' ? 'location-outline' : 'alert-circle'
            }
            size={24}
            color={colors.error}
          />
          <View style={styles.textGroup}>
            <Text style={styles.errorTitle}>{title}</Text>
            <Text style={styles.subtitle}>
              {errorMessage ?? 'An unknown error occurred.'}
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          {showSettings && (
            <Button
              title="Open Settings"
              variant="danger"
              compact
              onPress={openSettings}
            />
          )}
          <Button title="Retry" variant="outline" compact onPress={onRetry} />
        </View>
      </View>
    );
  }

  // Loading State
  if (
    status === 'idle' ||
    status === 'requesting_permission' ||
    status === 'acquiring'
  ) {
    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <PulseDot color={colors.primaryLight} />
          <Text style={styles.statusText}>
            {status === 'requesting_permission'
              ? 'Requesting permission...'
              : 'Acquiring GPS signal...'}
          </Text>
        </View>
      </View>
    );
  }

  // Tracking State
  const dotColor = insideGeofence ? colors.success : colors.warning;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <PulseDot color={dotColor} />
        <View style={styles.textGroup}>
          <Text style={styles.statusText}>
            {insideGeofence ? 'Inside Office Zone' : 'Outside Office Zone'}
          </Text>
          <Text style={styles.subtitle}>
            {distance !== null ? `${formatDistance(distance)} away` : 'Calculating...'}
            {!isAccurate && '  ·  Low accuracy'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glassBg,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.md,
  },
  errorCard: {
    borderColor: colors.errorLight,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dotWrapper: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
  },
  dotPulse: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
  },
  textGroup: {
    flex: 1,
  },
  statusText: {
    ...typography.bodyBold,
    color: colors.gray900,
  },
  subtitle: {
    ...typography.caption,
    color: colors.gray500,
    marginTop: 2,
  },
  errorTitle: {
    ...typography.bodyBold,
    color: colors.error,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
