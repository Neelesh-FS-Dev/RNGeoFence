# RNGeoFence

Geofence-based attendance app built with React Native. Employees can check in/out when they're within a set radius of the office.

## Setup

```sh
yarn install
cd ios && pod install && cd ..
```

### Maps API Keys

**Android** — add to `android/local.properties`:
```
MAPS_API_KEY=your_key_here
```

**iOS** — copy `ios/.xcode.env.local.example` to `ios/.xcode.env.local` and add your key, then run `pod install`.

### Run

```sh
yarn android
yarn ios
```

## Config

Office location and geofence radius can be changed in `src/constants.ts`.
