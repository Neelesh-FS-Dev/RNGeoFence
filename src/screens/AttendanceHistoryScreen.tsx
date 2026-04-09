import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttendanceCard, EmptyState, Header } from '../components';
import {
  formatDuration,
  getAttendanceRecords,
  getTotalDurationMs,
} from '../services/StorageService';
import { colors, spacing, typography } from '../theme';
import { AttendanceRecord } from '../types';

const keyExtractor = (item: AttendanceRecord) => item.id;

export default function AttendanceHistoryScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadRecords = useCallback(async () => {
    const data = await getAttendanceRecords();
    setRecords(data);
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  }, [loadRecords]);

  const todayKey = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    [],
  );

  const renderItem = useCallback(
    ({ item }: { item: AttendanceRecord }) => (
      <AttendanceCard record={item} isToday={item.date === todayKey} />
    ),
    [todayKey],
  );

  const totalTime = useMemo(
    () =>
      records.length > 0
        ? formatDuration(records.reduce((s, r) => s + getTotalDurationMs(r), 0))
        : '--',
    [records],
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons
            name="calendar"
            size={22}
            color={colors.primary}
            style={styles.statIcon}
          />
          <Text style={styles.statNumber}>{records.length}</Text>
          <Text style={styles.statLabel}>Total Days</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons
            name="timer"
            size={22}
            color={colors.primary}
            style={styles.statIcon}
          />
          <Text style={styles.statNumber}>{totalTime}</Text>
          <Text style={styles.statLabel}>Total Time</Text>
        </View>
      </View>
    ),
    [records.length, totalTime],
  );

  const contentContainerStyle = useMemo(
    () => [styles.list, { paddingBottom: insets.bottom + spacing.lg }],
    [insets.bottom],
  );

  return (
    <View style={styles.container}>
      <Header title="Attendance History" onBack={() => navigation.goBack()} />

      {records.length === 0 ? (
        <EmptyState
          title="No attendance records yet"
          subtitle="Check in when you're inside the office geofence to start tracking your attendance."
        />
      ) : (
        <FlatList
          data={records}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={contentContainerStyle}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray50,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    marginBottom: spacing.xs,
  },
  statNumber: {
    ...typography.h2,
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.gray500,
    marginTop: 4,
  },
});
