import { useCallback, useEffect, useState } from 'react';
import {
  getAttendanceRecords,
  getLatestStatus,
  saveAttendanceRecord,
  saveCheckOut,
} from '../services/StorageService';
import {
  AttendanceRecord,
  CheckInStatus,
  CheckOutStatus,
  LocationCoords,
} from '../types';

interface AttendanceState {
  records: AttendanceRecord[];
  isCheckedIn: boolean;
  checkInStatus: CheckInStatus;
  checkOutStatus: CheckOutStatus;
  checkIn: (
    coords: LocationCoords,
    distanceFromOffice: number,
  ) => Promise<void>;
  checkOut: (
    coords: LocationCoords,
    distanceFromOffice: number,
  ) => Promise<void>;
  refresh: () => Promise<void>;
}

export function useAttendance(): AttendanceState {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState<CheckInStatus>('idle');
  const [checkOutStatus, setCheckOutStatus] = useState<CheckOutStatus>('idle');

  const refresh = useCallback(async () => {
    const data = await getAttendanceRecords();
    setRecords(data);
    const status = await getLatestStatus();
    setIsCheckedIn(status.checkedIn);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const checkIn = useCallback(
    async (coords: LocationCoords, distanceFromOffice: number) => {
      setCheckInStatus('loading');
      setCheckOutStatus('idle');
      try {
        await saveAttendanceRecord(
          coords.latitude,
          coords.longitude,
          distanceFromOffice,
        );
        setIsCheckedIn(true);
        setCheckInStatus('success');
        await refresh();
      } catch {
        setCheckInStatus('error');
      }
    },
    [refresh],
  );

  const checkOut = useCallback(
    async (coords: LocationCoords, distanceFromOffice: number) => {
      setCheckOutStatus('loading');
      setCheckInStatus('idle');
      try {
        await saveCheckOut(
          coords.latitude,
          coords.longitude,
          distanceFromOffice,
        );
        setIsCheckedIn(false);
        setCheckOutStatus('success');
        await refresh();
      } catch {
        setCheckOutStatus('error');
      }
    },
    [refresh],
  );

  return {
    records,
    isCheckedIn,
    checkInStatus,
    checkOutStatus,
    checkIn,
    checkOut,
    refresh,
  };
}
