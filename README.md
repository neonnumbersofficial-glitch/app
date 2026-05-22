# NeonGlass Browser Prototype

A cyberpunk-themed Android browser with liquid glass UI, built-in ad blocking, and extension support.

## 📥 Download

**[👉 Download NeonGlass Browser APK](download.html)**

The latest APK is built automatically and available on [GitHub Releases](https://github.com/neonnumbersofficial-glitch/app/releases).

---

## 🎨 Features

- **Liquid Glass Design**: Stunning cyberpunk UI with neon green/red accents
- **Built-in Ad Blocking**: Browse ad-free by default
- **Local Storage**: History, bookmarks saved on device
- **Script Extensions**: Inject custom JavaScript into pages
- **Fast WebView Browser**: Chromium-based browsing engine

---

## 📂 Project Structure

### Android App (`android-browser/`)
- Full Android browser using WebView
- Back/forward/refresh controls
- Address bar with search
- Ad-block toggle
- Extensions manager for JavaScript injection

**Build:** `cd android-browser && gradle assembleDebug`

### Web Prototype (`index.html`)
- Browser UI prototype for desktop
- Same cyberpunk theme
- localStorage persistence

**Run:** Open `index.html` in a web browser

---

## 🚀 Automated Builds

Every push to `main` automatically:
1. Builds the APK using Android Gradle
2. Creates a GitHub Release with the APK
3. Deploys the landing page to GitHub Pages

Check [GitHub Actions](https://github.com/neonnumbersofficial-glitch/app/actions) for build status.

---

## 📖 Setup & Build Guide

See [BUILD_GUIDE.md](BUILD_GUIDE.md) for local setup instructions.

---

## 🔗 Links

- [Download APK](download.html)
- [GitHub Releases](https://github.com/neonnumbersofficial-glitch/app/releases)
- [Source Code](https://github.com/neonnumbersofficial-glitch/app)

---

## 📝 License

Open Source
