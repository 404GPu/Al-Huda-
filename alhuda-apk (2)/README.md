# Nur (Al-Huda) Android App

A simple Android WebView wrapper for:

- https://al-huda.ai.studio/

## Defaults used

- **App name:** Nur
- **Package ID:** `com.alhuda.nur`
- **Home URL:** `https://al-huda.ai.studio/`
- **Link behavior:** Links on `al-huda.ai.studio` open inside the app; other links open in the device browser/external apps.
- **Icon:** Generated placeholder (teal crescent/star)

## Project structure

- `app/src/main/java/com/alhuda/nur/MainActivity.java` — WebView activity
- `app/src/main/res/layout/activity_main.xml` — UI layout
- `app/src/main/AndroidManifest.xml` — app manifest
- `.github/workflows/build-apk.yml` — GitHub Actions workflow to build APK

## Build an APK (Option A: GitHub Actions, no local Android setup)

1. Create a new GitHub repository and upload this project (the contents of this folder).
2. Push to the `main` branch (or open the **Actions** tab and run the workflow manually).
3. In GitHub Actions, open the **Build Android APK** run.
4. Download the **Nur-debug-apk** artifact. It contains the debug APK.

> The debug APK is for testing/sideloading. For Play Store release, create a signed release build.

## Build an APK (Option B: Android Studio)

1. Install [Android Studio](https://developer.android.com/studio).
2. Open this folder (`alhuda-apk`) as a project.
3. Let Gradle sync.
4. Build:
   - **Debug APK:** `Build > Build Bundle(s) / APK(s) > Build APK(s)`
   - Or run on a connected device/emulator.

The debug APK will be at:

```
app/build/outputs/apk/debug/app-debug.apk
```

## Customization

- **Change URL:** edit `HOME_URL` in `app/src/main/java/com/alhuda/nur/MainActivity.java`
- **Change app name:** edit `app/src/main/res/values/strings.xml`
- **Change package ID:** update `namespace`/`applicationId` in `app/build.gradle` and move the Java package/folder.
- **Change icon:** replace files in `app/src/main/res/mipmap-*/` or update the adaptive icon drawable.

## Notes

- This is a WebView wrapper (not an offline/native rebuild of the website).
- The website must remain accessible for the app to load content.
- If the site needs features like file uploads, geolocation, camera/mic permissions, or push notifications, the WebView/activity will need extra handling.
