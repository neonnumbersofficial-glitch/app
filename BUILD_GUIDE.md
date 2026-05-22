# NeonGlass Browser - Build Guide

## Automated Build (GitHub Actions)

The APK is automatically built when you push to GitHub. Check the **Actions** tab in your repository to see build status.

**To trigger a build:**
```bash
git add .
git commit -m "Trigger APK build"
git push origin main
```

The built APK will be available as an artifact in the GitHub Actions run.

---

## Build Locally

### Prerequisites
- **Java 17+** - [Download](https://www.oracle.com/java/technologies/downloads/)
- **Android SDK** - [Download](https://developer.android.com/studio)

### Setup (macOS / Linux)

1. Set Android SDK environment:
```bash
export ANDROID_SDK_ROOT=~/Android/sdk
export ANDROID_HOME=$ANDROID_SDK_ROOT
export PATH=$PATH:$ANDROID_SDK_ROOT/emulator
export PATH=$PATH:$ANDROID_SDK_ROOT/platform-tools
export PATH=$PATH:$ANDROID_SDK_ROOT/build-tools/34.0.0
```

2. Install required SDK components:
```bash
sdkman install java 17.0.0-sem
sdkman install gradle 8.2.1
```

3. Download Android SDK via Android Studio:
   - Launch Android Studio
   - Go to SDK Manager
   - Install SDK Platform API 34 (or later)
   - Install Android SDK Build-Tools 34.0.0

### Build Debug APK

```bash
cd android-browser
chmod +x gradlew
./gradlew clean assembleDebug
```

**Output:** `app/build/outputs/apk/debug/app-debug.apk`

### Install on Device/Emulator

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### Build Release APK (for Play Store)

```bash
./gradlew assembleRelease
```

You'll need to sign it with a keystore.

---

## File Structure

```
android-browser/
├── app/
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/neonglass/browser/
│   │   │   ├── MainActivity.kt
│   │   │   └── ExtensionsActivity.kt
│   │   └── res/
│   │       ├── layout/
│   │       ├── drawable/
│   │       └── values/
│   └── build.gradle
├── build.gradle
├── settings.gradle
└── gradlew
```

---

## Troubleshooting

**Build fails with "SDK not found"**
- Ensure `ANDROID_SDK_ROOT` is set correctly
- Install API 34 SDK Platform in Android Studio

**Java version mismatch**
- Check: `java -version`
- Should be Java 17+

**Permission denied on gradlew**
```bash
chmod +x android-browser/gradlew
```

---

## Next Steps

1. Push code: `git push origin main`
2. Go to **Actions** tab on GitHub
3. Wait for build to complete
4. Download APK from artifacts
5. Install on Android phone/emulator
