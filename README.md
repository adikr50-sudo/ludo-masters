# LUDO MASTERS

Mobile-first Ludo game source package with 2–4 local players, CPU opponents, animated original characters, sound, vibration, PWA support and a Capacitor Android wrapper.

The complete source is stored in `source-archive/` as base64 split parts. The GitHub Actions workflow decodes and extracts it, runs the smoke tests and builds a debug APK.

## Build
Open the Actions tab and run **Build Android APK** (or push a commit). The APK is uploaded as the `LUDO-MASTERS-debug-apk` artifact.

This is a debug build, not a signed Play Store release. Online multiplayer and Play Store signing are not included.
