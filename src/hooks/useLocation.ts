import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  clearWatch,
  getDistanceFromOffice,
  isInsideGeofence,
  isLocationAccurate,
  requestLocationPermission,
  watchPosition,
} from '../services/LocationService';
import { LocationCoords, LocationStatus } from '../types';

interface LocationState {
  coords: LocationCoords | null;
  status: LocationStatus;
  distance: number | null;
  insideGeofence: boolean;
  isAccurate: boolean;
  errorMessage: string | null;
  retry: () => void;
}

export function useLocation(): LocationState {
  const [coords, setCoords] = useState<LocationCoords | null>(null);
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [distance, setDistance] = useState<number | null>(null);
  const [insideGeofence, setInsideGeofence] = useState(false);
  const [isAccurate, setIsAccurate] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startTracking = useCallback(async () => {
    stopWatching();
    setStatus('requesting_permission');
    setErrorMessage(null);

    const permission = await requestLocationPermission();

    if (permission === 'denied') {
      setStatus('permission_denied');
      setErrorMessage(
        'Location permission was denied. Please allow location access to use attendance check-in.',
      );
      return;
    }

    if (permission === 'blocked') {
      setStatus('permission_blocked');
      setErrorMessage(
        'Location permission is permanently blocked. Please enable it from your device Settings.',
      );
      return;
    }

    setStatus('acquiring');

    watchIdRef.current = watchPosition({
      onLocation: location => {
        setCoords(location);
        setStatus('tracking');
        setErrorMessage(null);

        const dist = getDistanceFromOffice(location);
        setDistance(Math.round(dist));
        setInsideGeofence(isInsideGeofence(location));
        setIsAccurate(isLocationAccurate(location));
      },
      onError: (code, message) => {
        if (code === 2) {
          setStatus('gps_disabled');
          setErrorMessage(
            'GPS is turned off. Please enable Location Services to continue.',
          );
        } else if (code === 3) {
          setStatus('error');
          setErrorMessage(
            'Location request timed out. Make sure you are in an area with GPS signal and try again.',
          );
        } else {
          setStatus('error');
          setErrorMessage(message);
        }
      },
    });
  }, [stopWatching]);

  useEffect(() => {
    startTracking();
    return stopWatching;
  }, [startTracking, stopWatching]);

  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (
        nextState === 'active' &&
        (status === 'permission_denied' ||
          status === 'gps_disabled' ||
          status === 'error')
      ) {
        startTracking();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [status, startTracking]);

  return {
    coords,
    status,
    distance,
    insideGeofence,
    isAccurate,
    errorMessage,
    retry: startTracking,
  };
}
