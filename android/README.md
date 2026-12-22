# MOUAU Scholara — Android App

This folder contains the real Android Studio project for **MOUAU Scholara** (`com.mouau.scholara`), built as a **Trusted Web Activity** so Google Sign-In, the camera/QR scanner, offline caching, and automatic web updates all work properly.

## Build the `.apk` automatically (no Android Studio needed)

1. Push this project to GitHub using the **GitHub** button in AI Studio.
2. Open your repo on GitHub → **Actions** → **Build Android APK** → **Run workflow**.
3. When it finishes (about 2 minutes), download **MOUAU-Scholara-APK** to get `MOUAU-Scholara.apk`.

## Serve it from your `/download` page

Upload `MOUAU-Scholara.apk` to any public HTTPS host (such as a GitHub Release asset) and set:

```env
ANDROID_APK_URL=https://your-direct-link-to/MOUAU-Scholara.apk
```

Your `/download` page will automatically show the **Download Android APK** button.
(Alternatively, place the file at `public/downloads/mouau-scholara.apk` before publishing.)

## Optional: Hide the Chrome address bar

To make Android launch the app completely full-screen with no browser bar, generate a signing keystore and host `/.well-known/assetlinks.json` on your domain with your keystore's SHA-256 fingerprint.
