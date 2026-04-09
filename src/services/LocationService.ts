import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';
import {
  ACCURACY_THRESHOLD_METERS,
  GEOFENCE_RADIUS_METERS,
  LOCATION_CONFIG,
  OFFICE_LOCATION,
} from '../constants';
import { LocationCoords } from '../types';

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function getDistanceMeters(
  from: LocationCoords,
  to: LocationCoords,
): number {
  const R = 6371000;
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getDistanceFromOffice(coords: LocationCoords): number {
  return getDistanceMeters(coords, OFFICE_LOCATION);
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)}km`;
  }
  return `${meters}m`;
}

export function isInsideGeofence(coords: LocationCoords): boolean {
  return getDistanceFromOffice(coords) <= GEOFENCE_RADIUS_METERS;
}

export function isLocationAccurate(coords: LocationCoords): boolean {
  if (coords.accuracy == null) {
    return true;
  }
  return coords.accuracy <= ACCURACY_THRESHOLD_METERS;
}

export type PermissionResult = 'granted' | 'denied' | 'blocked';

export async function requestLocationPermission(): Promise<PermissionResult> {
  if (Platform.OS === 'ios') {
    return new Promise(resolve => {
      Geolocation.requestAuthorization(
        () => resolve('granted'),
        error => {
          if (error.code === 1) {
            resolve('denied');
          } else {
            resolve('blocked');
          }
        },
      );
    });
  }

  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location Permission Required',
      message:
        'GeoFence Attendance needs access to your location to verify you are inside the office area for check-in.',
      buttonPositive: 'Allow',
      buttonNegative: 'Deny',
    },
  );

  if (result === PermissionsAndroid.RESULTS.GRANTED) {
    return 'granted';
  }
  if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
    return 'blocked';
  }
  return 'denied';
}

export interface PositionCallbacks {
  onLocation: (coords: LocationCoords) => void;
  onError: (code: number, message: string) => void;
}

export function watchPosition(callbacks: PositionCallbacks): number {
  Geolocation.getCurrentPosition(
    position => {
      callbacks.onLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? undefined,
      });
    },
    () => {},
    {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 30000,
    },
  );

  // Follow up with a high-accuracy fix so the initial low-accuracy reading gets replaced
  // even if the user isn't moving (distanceFilter won't trigger without movement).
  Geolocation.getCurrentPosition(
    position => {
      callbacks.onLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? undefined,
      });
    },
    () => {},
    {
      enableHighAccuracy: true,
      timeout: LOCATION_CONFIG.timeout,
      maximumAge: 0,
    },
  );

  const watchId = Geolocation.watchPosition(
    position => {
      callbacks.onLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? undefined,
      });
    },
    error => {
      callbacks.onError(
        error.code,
        error.message || 'Unable to determine location',
      );
    },
    LOCATION_CONFIG,
  );

  return watchId;
}

export function clearWatch(watchId: number): void {
  Geolocation.clearWatch(watchId);
}
