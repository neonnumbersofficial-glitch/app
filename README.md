# NeonGlass Browser Prototype

This workspace includes two browser prototypes:

- `index.html` / `styles.css` / `script.js`: a web-based browser UI prototype with tabs, bookmarks, history, and localStorage persistence.
- `android-browser/`: a starter Android WebView browser app with an ad-block toggle and JavaScript injection-based extension manager.

## Android app

Open `android-browser` in Android Studio to run the Android browser prototype.

## Web prototype

Open `index.html` in your browser to test the liquid glass cyberpunk browser UI.

## Notes

These are prototypes, not full Chromium-based browser engines. The Android app uses WebView and cannot run full Chrome desktop extensions directly, but it includes a simple page script manager for extension-like behavior.
