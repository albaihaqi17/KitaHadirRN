# KitaHadir — React Native (Expo)

A **cross-platform** attendance app (Android & iOS) built with **React Native + Expo**.
It can be developed and run **on Windows (Android)**, and its iOS build can be produced
**in the cloud via Expo EAS — without a Mac**.

> Originally an Android (Kotlin) app, rebuilt as a native cross-platform app with a clean,
> iOS-inspired design, smooth animations, and a richer feature set.

## Tech stack

| Need | Library |
|---|---|
| UI & navigation | React Native, React Navigation (stack + bottom tabs) |
| Local storage | `expo-sqlite` (replaces Android Room/SQLite) |
| Login session | `@react-native-async-storage/async-storage` |
| Selfie camera | `expo-image-picker` (front camera) |
| Location + address | `expo-location` (GPS + reverse geocode) |
| Maps | `react-native-maps` |
| Date/time picker | `@react-native-community/datetimepicker` |
| Password security | `expo-crypto` (SHA-256 hashing) |
| Biometric login | `expo-local-authentication` (Face ID / fingerprint) |
| Reminders | `expo-notifications` (local notifications) |
| Animations | `react-native-reanimated` |
| Haptics | `expo-haptics` |

Minimum target: Android 7+ / iOS 15+ (Expo SDK 52).

## Features

- **Home / Dashboard** — live digital clock, "checked in today?" status, today's check-in/out
  times with work duration, attendance streak, total records, and a last-7-days chart.
- **Login & Sign up** — local accounts with SHA-256 hashed passwords.
- **Biometric login** — sign back in with Face ID / fingerprint.
- **Attendance (check-in / check-out)** — front-camera selfie + automatic GPS location
  (address + map) + date/time + notes.
- **Geofencing** — check-in is only allowed within the office radius (see `src/config.js`).
  Outside the radius the button is disabled and the map shows the radius circle.
- **History** — tap a record to open the **detail** view (large photo + map), long-press to delete.
- **Calendar** — monthly attendance calendar; days with attendance are marked with a dot.
- **Daily reminder** — optional local notification to remind you to check in.
- **Dark mode** — System / Light / Dark, switchable in-app and persisted (iOS system colors).
- **Haptic feedback** — subtle vibrations on success / error / key actions.
- **iOS-style animations** — spring button press, fade/slide-in screens, staggered list items,
  native screen transitions.

### Changing the office location (geofence)
Edit `src/config.js` → update `latitude`, `longitude`, and `radiusMeters` in the `OFFICE`
object to match your office/campus.

## Prerequisites (Windows)

1. Install **Node.js LTS** (https://nodejs.org).
2. For the Android emulator: install **Android Studio** and create one virtual device (AVD).
   - *Or* without an emulator: install the **Expo Go** app from the Play Store on a real Android phone.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Align native module versions with the Expo SDK
npx expo install --fix

# 3. Start the dev server
npx expo start
```

### Run on an Android Studio emulator
1. Open **Android Studio ▸ Device Manager**, create & launch a virtual device (e.g. Pixel).
2. Run `npx expo start`, then press **`a`**.
3. The app installs and opens in the emulator — design + animations are visible here.

### Run on a real Android phone (to test camera & GPS)
- Scan the QR code from `npx expo start` with the **Expo Go** app (from the Play Store).

> Note: **camera & GPS only work on a real device** (Expo Go), not on the emulator.
> Animations & UI still render on the emulator. For portfolio screenshots/video that show
> camera & location, use a real phone via Expo Go.

## Build for iOS WITHOUT a Mac (Expo EAS)

```bash
npm install -g eas-cli
eas login                 # create a free Expo account
eas build --platform ios  # build on Expo's hosted Apple cloud
```

> Installing onto a physical iPhone requires an Apple Developer account, but an EAS build is
> enough to demonstrate that this codebase is genuinely iOS-ready.

## Project structure

```
KitaHadirRN/
├── App.js                        # entry: init DB + routing based on login
├── app.json                      # Expo config + camera/location/biometric permissions
├── package.json
└── src/
    ├── theme.js                  # light/dark palette + ThemeProvider + useColors/useTheme
    ├── config.js                 # office location + geofence radius + distance helper
    ├── context/AuthContext.js    # login session state
    ├── db/database.js            # SQLite (accounts + attendance)
    ├── components/PressableScale.js   # animated (spring) button
    ├── utils/hash.js             # SHA-256 password hashing
    ├── utils/haptics.js          # haptic feedback helpers
    ├── utils/notifications.js    # daily reminder scheduling
    ├── navigation/AppTabs.js     # bottom tabs + History stack
    └── screens/
        ├── DashboardScreen.js
        ├── LoginScreen.js
        ├── RegisterScreen.js
        ├── AbsenScreen.js        # check-in / check-out
        ├── HistoryScreen.js
        ├── AttendanceDetailScreen.js
        ├── CalendarScreen.js
        └── AccountScreen.js
```

## Notes

- The local database is per-device; uninstalling the app clears its data. There is no seeded
  account, so **sign up first**, then log in.
- The first launch must be a password login; afterwards biometric login is offered.
