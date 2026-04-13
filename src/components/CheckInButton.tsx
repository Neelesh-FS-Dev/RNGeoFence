import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { CheckInStatus, CheckOutStatus } from '../types';
import { borderRadius, shadows, spacing, typography, useTheme } from '../theme';

interface Props {
  insideGeofence: boolean;
  isCheckedIn: boolean;
  checkInStatus: CheckInStatus;
  checkOutStatus: CheckOutStatus;
  isAccurate: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
}

function CheckInButton({
  insideGeofence,
  isCheckedIn,
  checkInStatus,
  checkOutStatus,
  isAccurate,
  onCheckIn,
  onCheckOut,
}: Props) {
  const { colors } = useTheme();

  const isLoading = checkInStatus === 'loading' || checkOutStatus === 'loading';

  const checkInDisabled = isLoading || !insideGeofence || !isAccurate;
  const checkOutDisabled = isLoading;

  const disabled = isCheckedIn ? checkOutDisabled : checkInDisabled;
  const onPress = isCheckedIn ? onCheckOut : onCheckIn;
  const bg = isCheckedIn ? colors.error : colors.success;
  const label = isCheckedIn ? 'Check Out' : 'Check In';

  const hint =
    !isCheckedIn && !insideGeofence
      ? 'Move closer to office'
      : !isCheckedIn && !isAccurate
      ? 'Waiting for better signal'
      : '';

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: bg },
          disabled && styles.disabledButton,
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.75}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <View style={styles.buttonContent}>
            <Ionicons
              name={isCheckedIn ? 'log-out-outline' : 'log-in-outline'}
              size={22}
              color="#FFFFFF"
            />
            <Text style={styles.buttonLabel}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>

      {hint !== '' && (
        <Text style={[styles.hint, { color: colors.gray500 }]}>{hint}</Text>
      )}
      {checkInStatus === 'success' && (
        <Text style={[styles.successText, { color: colors.success }]}>
          Checked in!
        </Text>
      )}
      {checkOutStatus === 'success' && (
        <Text style={[styles.successText, { color: colors.success }]}>
          Checked out!
        </Text>
      )}
      {(checkInStatus === 'error' || checkOutStatus === 'error') && (
        <Text style={[styles.errorText, { color: colors.error }]}>
          Failed to save. Try again.
        </Text>
      )}
    </View>
  );
}

export default React.memo(CheckInButton);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
  },
  button: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg + 2,
    borderRadius: borderRadius.xl,
    ...shadows.md,
  },
  disabledButton: {
    opacity: 0.35,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttonLabel: {
    ...typography.button,
    color: '#FFFFFF',
  },
  hint: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  successText: {
    ...typography.captionBold,
    marginTop: spacing.sm,
  },
  errorText: {
    ...typography.captionBold,
    marginTop: spacing.sm,
  },
});
