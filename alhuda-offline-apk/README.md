# Nur (Al-Huda) Android App (Offline-capable wrapper)

This version bundles the web app inside the APK (from `websrc/`) so the app can open without internet for built-in/offline features.

## What works offline
- App opens without WiFi (bundled inside the APK)
- Built-in content/screens that don't need live data
- Tasbih / local settings / bookmarks saved on device
- Qibla compass (no WiFi needed, but device location/sensor permission is required)

## What still needs internet
- Nur AI / Scholar chat and AI insight features (Gemini backend)
- Quran Explorer content/audio as currently implemented (fetched from online API)
- Update check and external links

## Update notification (GitHub)
The app checks:
`https://raw.githubusercontent.com/404GPu/Al-Huda-/main/latest-version.json`

If the version in that file is newer than the app version, it shows an "Update available" message and opens the GitHub releases page.

Update process:
1. Change `versionName` (and `versionCode`) in `app/build.gradle`
2. Build a new APK (GitHub Actions)
3. Upload APK to GitHub Releases
4. Update `latest-version.json` to the same version

## Build (GitHub Actions)
This repo includes `.github/workflows/build-apk.yml` which:
- builds the web app from `websrc/`
- copies the built files into `app/src/main/assets/www/`
- builds a debug APK
- uploads `Nur-debug-apk` artifact

## Local build (optional)
Requirements: Node.js, Android SDK, Java 17, Gradle/Android Studio

```bash
cd websrc
npm install
npm run build
cd ..
rm -rf app/src/main/assets/www
mkdir -p app/src/main/assets/www
cp -r websrc/dist/* app/src/main/assets/www/
gradle assembleDebug
```
