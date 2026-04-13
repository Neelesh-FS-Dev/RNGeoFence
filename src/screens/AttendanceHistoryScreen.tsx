import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttendanceCard, EmptyState, Header } from '../components';
import {
  formatDuration,
  getAttendanceRecords,
  getTotalDurationMs,
} from '../services/StorageService';
import { borderRadius, spacing, typography, useTheme } from '../theme';
import { AttendanceRecord } from '../types';

type FilterKey = 'all' | 'week' | 'month';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
];

function getStartOfWeek(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1; // Monday as start
  d.setDate(d.getDate() - diff);
  return d;
}

function getStartOfMonth(): Date {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

const keyExtractor = (item: AttendanceRecord) => item.id;

export default function AttendanceHistoryScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterKey>('all');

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

  const filteredRecords = useMemo(() => {
    if (filter === 'all') {
      return records;
    }
    const cutoff = filter === 'week' ? getStartOfWeek() : getStartOfMonth();
    const cutoffKey = `${cutoff.getFullYear()}-${String(
      cutoff.getMonth() + 1,
    ).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
    return records.filter(r => r.id >= cutoffKey);
  }, [records, filter]);

  const todayKey = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: AttendanceRecord }) => (
      <AttendanceCard record={item} isToday={item.date === todayKey} />
    ),
    [todayKey],
  );

  const totalTime = useMemo(
    () =>
      filteredRecords.length > 0
        ? formatDuration(
            filteredRecords.reduce((s, r) => s + getTotalDurationMs(r), 0),
          )
        : '--',
    [filteredRecords],
  );

  const avgDuration = useMemo(() => {
    if (filteredRecords.length === 0) {
      return '--';
    }
    const totalMs = filteredRecords.reduce(
      (s, r) => s + getTotalDurationMs(r),
      0,
    );
    return formatDuration(Math.round(totalMs / filteredRecords.length));
  }, [filteredRecords]);

  const listHeader = useMemo(
    () => (
      <>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <Ionicons
              name="calendar"
              size={20}
              color={colors.primary}
              style={styles.statIcon}
            />
            <Text style={[styles.statNumber, { color: colors.gray900 }]}>
              {filteredRecords.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>
              Days
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <Ionicons
              name="timer"
              size={20}
              color={colors.success}
              style={styles.statIcon}
            />
            <Text style={[styles.statNumber, { color: colors.gray900 }]}>
              {totalTime}
            </Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>
              Total
            </Text>
          </View>
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.white,
                shadowColor: colors.shadow,
              },
            ]}
          >
            <Ionicons
              name="analytics"
              size={20}
              color={colors.warning}
              style={styles.statIcon}
            />
            <Text style={[styles.statNumber, { color: colors.gray900 }]}>
              {avgDuration}
            </Text>
            <Text style={[styles.statLabel, { color: colors.gray500 }]}>
              Avg/Day
            </Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterRow}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                {
                  backgroundColor: colors.white,
                  borderColor: colors.gray200,
                },
                filter === f.key && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              ]}
              onPress={() => setFilter(f.key)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: colors.gray600 },
                  filter === f.key && { color: '#FFFFFF' },
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Section label */}
        <Text style={[styles.sectionLabel, { color: colors.gray500 }]}>
          {filter === 'all'
            ? 'All Records'
            : filter === 'week'
            ? 'This Week'
            : 'This Month'}
          {filteredRecords.length > 0 ? ` (${filteredRecords.length})` : ''}
        </Text>
      </>
    ),
    [filteredRecords.length, totalTime, avgDuration, filter, colors],
  );

  const contentContainerStyle = useMemo(
    () => [styles.list, { paddingBottom: insets.bottom + spacing.lg }],
    [insets.bottom],
  );

  const emptyComponent = useMemo(
    () =>
      filter !== 'all' ? (
        <View style={styles.emptyFilter}>
          <Ionicons name="filter-outline" size={36} color={colors.gray300} />
          <Text style={[styles.emptyFilterTitle, { color: colors.gray600 }]}>
            No records found
          </Text>
          <Text style={[styles.emptyFilterSubtitle, { color: colors.gray400 }]}>
            No attendance records for this period. Try a different filter.
          </Text>
        </View>
      ) : null,
    [filter, colors],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.gray50 }]}>
      <Header title="Attendance History" onBack={() => navigation.goBack()} />

      {records.length === 0 ? (
        <EmptyState
          title="No attendance records yet"
          subtitle="Check in when you're inside the office geofence to start tracking your attendance."
        />
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={emptyComponent}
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
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    marginBottom: spacing.xs,
  },
  statNumber: {
    ...typography.bodyBold,
  },
  statLabel: {
    ...typography.small,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  filterText: {
    ...typography.captionBold,
  },
  sectionLabel: {
    ...typography.captionBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  emptyFilter: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.sm,
  },
  emptyFilterTitle: {
    ...typography.bodyBold,
  },
  emptyFilterSubtitle: {
    ...typography.caption,
    textAlign: 'center',
  },
});
