export const OFFICE_LOCATION = {
  latitude: 37.3349,
  longitude: -122.0082,
  title: 'Apple Park',
};

export const GEOFENCE_RADIUS_METERS = 100;

export const ACCURACY_THRESHOLD_METERS = 50;

export const MAP_DELTA = {
  latitudeDelta: 0.004,
  longitudeDelta: 0.004,
};

export const LOCATION_CONFIG = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 10000,
  distanceFilter: 5,
  interval: 5000,
  fastestInterval: 2000,
};

export const DEMO_PROFILE = {
  employeeName: 'Neelesh Yadav',
  employeeId: 'EMP-2024-0042',
  department: 'Engineering',
  officeName: OFFICE_LOCATION.title,
  geofenceRadius: GEOFENCE_RADIUS_METERS,
  appVersion: '1.0.0',
  appLabel: 'Portfolio Demo',
};
