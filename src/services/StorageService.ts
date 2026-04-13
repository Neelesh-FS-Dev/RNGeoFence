import AsyncStorage from '@react-native-async-storage/async-storage';
import { AttendanceRecord, Session } from '../types';

const ATTENDANCE_KEY = '@geofence/attendance_records';

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function getDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function getAttendanceRecords(): Promise<AttendanceRecord[]> {
  const data = await AsyncStorage.getItem(ATTENDANCE_KEY);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
}

export async function getLatestStatus(): Promise<{
  checkedIn: boolean;
}> {
  const records = await getAttendanceRecords();
  if (records.length === 0) {
    return { checkedIn: false };
  }
  const latest = records[0];
  const lastSession = latest.sessions[latest.sessions.length - 1];
  return {
    checkedIn: lastSession != null && lastSession.checkOutTime == null,
  };
}

export async function saveAttendanceRecord(
  latitude: number,
  longitude: number,
  distanceFromOffice: number,
): Promise<AttendanceRecord> {
  const now = new Date();
  const dayKey = getDayKey(now);

  const session: Session = {
    checkInTime: formatTime(now),
    checkInTimestamp: now.getTime(),
    checkInLatitude: latitude,
    checkInLongitude: longitude,
    checkInDistance: distanceFromOffice,
  };

  const records = await getAttendanceRecords();
  const existingIndex = records.findIndex(r => r.id === dayKey);

  if (existingIndex >= 0) {
    records[existingIndex].sessions.push(session);
  } else {
    const record: AttendanceRecord = {
      id: dayKey,
      date: formatDate(now),
      sessions: [session],
    };
    records.unshift(record);
  }

  await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  return records[existingIndex >= 0 ? existingIndex : 0];
}

export async function saveCheckOut(
  latitude: number,
  longitude: number,
  distanceFromOffice: number,
): Promise<AttendanceRecord | null> {
  const records = await getAttendanceRecords();
  if (records.length === 0) {
    return null;
  }

  const now = new Date();
  const latest = records[0];
  const lastSession = latest.sessions[latest.sessions.length - 1];

  if (!lastSession || lastSession.checkOutTime != null) {
    return null;
  }

  lastSession.checkOutTime = formatTime(now);
  lastSession.checkOutTimestamp = now.getTime();
  lastSession.checkOutLatitude = latitude;
  lastSession.checkOutLongitude = longitude;
  lastSession.checkOutDistance = distanceFromOffice;

  await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
  return records[0];
}

export function getTotalDurationMs(record: AttendanceRecord): number {
  let total = 0;
  for (const s of record.sessions ?? []) {
    if (s.checkOutTimestamp) {
      total += s.checkOutTimestamp - s.checkInTimestamp;
    } else {
      total += Date.now() - s.checkInTimestamp;
    }
  }
  return total;
}

export function formatDuration(ms: number): string {
  if (ms <= 0) {
    return '0m';
  }
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}
