import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { AttendanceRecord } from '../types';
import { borderRadius, colors, spacing, typography } from '../theme';
import { formatDuration, getTotalDurationMs } from '../services/StorageService';
import Badge from './Badge';
import Card from './Card';

interface Props {
  record: AttendanceRecord;
  isToday?: boolean;
}

function AttendanceCard({ record, isToday = false }: Props) {
  const totalMs = getTotalDurationMs(record);
  const sessions = record.sessions ?? [];
  const firstCheckIn = sessions.length > 0 ? sessions[0].checkInTime : '--';
  const lastSession =
    sessions.length > 0 ? sessions[sessions.length - 1] : null;
  const lastCheckOut = lastSession?.checkOutTime ?? '--';
  const hasOpenSession =
    lastSession != null && lastSession.checkOutTime == null;

  return (
    <Card style={isToday ? styles.todayCard : undefined}>
      <View style={styles.header}>
        <View style={styles.dateRow}>
          <View style={[styles.dateDot, isToday && styles.dateDotToday]} />
          <Text style={styles.date}>{record.date}</Text>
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

      <View style={styles.sessionRow}>
        <View style={styles.sessionItem}>
          <Ionicons name="log-in-outline" size={14} color={colors.gray400} />
          <Text style={styles.sessionLabel}>Check In</Text>
          <Text style={styles.sessionValue}>{firstCheckIn}</Text>
        </View>
        <View style={styles.sessionDash}>
          <Ionicons name="arrow-forward" size={12} color={colors.gray400} />
        </View>
        <View style={styles.sessionItem}>
          <Ionicons name="log-out-outline" size={14} color={colors.gray400} />
          <Text style={styles.sessionLabel}>Check Out</Text>
          <Text style={styles.sessionValue}>{lastCheckOut}</Text>
        </View>
        <View style={styles.sessionItem}>
          <Ionicons name="time-outline" size={14} color={colors.gray400} />
          <Text style={styles.sessionLabel}>Total</Text>
          <Text style={styles.sessionValue}>
            {totalMs > 0 ? formatDuration(totalMs) : '--'}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export default React.memo(AttendanceCard);

const styles = StyleSheet.create({
  todayCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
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
    backgroundColor: colors.gray300,
  },
  dateDotToday: {
    backgroundColor: colors.primary,
  },
  date: {
    ...typography.bodyBold,
    color: colors.gray900,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray50,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
  },
  sessionItem: {
    flex: 1,
  },
  sessionDash: {
    paddingHorizontal: spacing.xs,
  },
  sessionLabel: {
    ...typography.small,
    color: colors.gray500,
    marginBottom: 1,
  },
  sessionValue: {
    ...typography.captionBold,
    color: colors.gray800,
  },
});
