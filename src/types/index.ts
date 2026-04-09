export interface LocationCoords {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface Session {
  checkInTime: string;
  checkInTimestamp: number;
  checkInLatitude: number;
  checkInLongitude: number;
  checkInDistance: number;
  checkOutTime?: string;
  checkOutTimestamp?: number;
  checkOutLatitude?: number;
  checkOutLongitude?: number;
  checkOutDistance?: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  sessions: Session[];
}

export type LocationStatus =
  | 'idle'
  | 'requesting_permission'
  | 'permission_denied'
  | 'permission_blocked'
  | 'gps_disabled'
  | 'acquiring'
  | 'tracking'
  | 'error';

export type CheckInStatus = 'idle' | 'loading' | 'success' | 'error';

export type CheckOutStatus = 'idle' | 'loading' | 'success' | 'error';
