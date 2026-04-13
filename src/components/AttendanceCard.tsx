import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { AttendanceRecord } from '../types';
import { borderRadius, spacing, typography, useTheme } from '../theme';
import { formatDuration, getTotalDurationMs } from '../services/StorageService';
import Badge from './Badge';
import Card from './Card';

interface Props {
  record: AttendanceRecord;
  isToday?: boolean;
}

function AttendanceCard({ record, isToday = false }: Props) {
  const { colors } = useTheme();
  const totalMs = getTotalDurationMs(record);
  const sessions = record.sessions ?? [];
  const firstCheckIn = sessions.length > 0 ? sessions[0].checkInTime : '--';
  const lastSession =
    sessions.length > 0 ? sessions[sessions.length - 1] : null;
  const lastCheckOut = lastSession?.checkOutTime ?? '--';
  const hasOpenSession =
    lastSession != null && lastSession.checkOutTime == null;

  return (
    <Card
      style={
        isToday
          ? { borderLeftWidth: 3, borderLeftColor: colors.primary }
          : undefined
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.dateRow}>
          <View
            style={[
              styles.dateDot,
              { backgroundColor: isToday ? colors.primary : colors.gray300 },
            ]}
          />
          <Text style={[styles.date, { color: colors.gray900 }]}>
            {record.date}
          </Text>
          {isToday && <Badge label="Today" variant="info" />}
        </View>
        <View style={styles.headerRight}>
          {hasOpenSession && <Badge label="Active" variant="warning" />}
          <Badge
            label={totalMs > 0 ? formatDuration(totalMs) : '--'}
            variant="success"
          />
        </View>
      </View>

      {/* Combined summary */}
      <View style={[styles.summaryRow, { backgroundColor: colors.gray50 }]}>
        <View style={styles.summaryItem}>
          <Ionicons name="log-in-outline" size={14} color={colors.success} />
          <Text style={[styles.summaryLabel, { color: colors.gray500 }]}>
            First In
          </Text>
          <Text style={[styles.summaryValue, { color: colors.gray800 }]}>
            {firstCheckIn}
          </Text>
        </View>
        <View style={styles.summaryDash}>
          <Ionicons name="arrow-forward" size={12} color={colors.gray300} />
        </View>
        <View style={styles.summaryItem}>
          <Ionicons
            name="log-out-outline"
            size={14}
            color={lastCheckOut !== '--' ? colors.primary : colors.gray300}
          />
          <Text style={[styles.summaryLabel, { color: colors.gray500 }]}>
            Last Out
          </Text>
          <Text
            style={[
              styles.summaryValue,
              { color: colors.gray800 },
              lastCheckOut === '--' && {
                color: colors.gray300,
                fontStyle: 'italic',
              },
            ]}
          >
            {lastCheckOut}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Ionicons name="time-outline" size={14} color={colors.gray400} />
          <Text style={[styles.summaryLabel, { color: colors.gray500 }]}>
            Duration
          </Text>
          <Text style={[styles.summaryValue, { color: colors.gray800 }]}>
            {totalMs > 0 ? formatDuration(totalMs) : '--'}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export default React.memo(AttendanceCard);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dateDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  date: {
    ...typography.bodyBold,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  summaryItem: {
    flex: 1,
  },
  summaryDash: {
    paddingHorizontal: spacing.xs,
  },
  summaryLabel: {
    ...typography.small,
    marginBottom: 1,
  },
  summaryValue: {
    ...typography.captionBold,
  },
});
