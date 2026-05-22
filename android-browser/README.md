# NeonGlass Browser Android Prototype

This is an Android WebView browser prototype with a liquid glass cyberpunk theme.

## What it includes

- Android `WebView` browser shell
- URL/search address bar
- Back / forward / refresh controls
- Local browsing history saved with `SharedPreferences`
- AdBlock toggle with simple host/path blocking
- Extensions manager for JavaScript page injection

## Important limitations

- This is a starter Android app, not a full Chromium browser engine.
- Android WebView does not support desktop Chrome extensions directly.
- The extensions manager allows injecting JavaScript snippets into pages, which is only an approximation of extension behavior.

## Run it

1. Open the `android-browser` project in Android Studio.
2. Sync Gradle.
3. Build and run on an Android device or emulator.

## Notes

The code is designed for a mobile-only browser app experience. It saves state locally within the app and runs entirely on the Android device.
