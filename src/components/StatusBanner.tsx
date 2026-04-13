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
import { borderRadius, shadows, spacing, typography, useTheme } from '../theme';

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
  const { colors } = useTheme();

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
      <View
        style={[
          styles.card,
          {
            borderColor: colors.errorLight,
            backgroundColor: colors.white,
          },
        ]}
      >
        <View style={styles.row}>
          <Ionicons
            name={
              status === 'gps_disabled' ? 'location-outline' : 'alert-circle'
            }
            size={24}
            color={colors.error}
          />
          <View style={styles.textGroup}>
            <Text style={[styles.errorTitle, { color: colors.error }]}>
              {title}
            </Text>
            <Text style={[styles.subtitle, { color: colors.gray500 }]}>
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
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.glassBg,
            borderColor: colors.glassBorder,
          },
        ]}
      >
        <View style={styles.row}>
          <PulseDot color={colors.primaryLight} />
          <Text style={[styles.statusText, { color: colors.gray900 }]}>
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
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.glassBg,
          borderColor: colors.glassBorder,
        },
      ]}
    >
      <View style={styles.row}>
        <PulseDot color={dotColor} />
        <View style={styles.textGroup}>
          <Text style={[styles.statusText, { color: colors.gray900 }]}>
            {insideGeofence ? 'Inside Office Zone' : 'Outside Office Zone'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.gray500 }]}>
            {distance !== null
              ? `${formatDistance(distance)} away`
              : 'Calculating...'}
            {!isAccurate && '  ·  Low accuracy'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    ...shadows.md,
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
  },
  subtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  errorTitle: {
    ...typography.bodyBold,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
