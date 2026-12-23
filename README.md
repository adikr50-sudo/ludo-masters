# LUDO MASTERS

Mobile-first Ludo game source package with 2–4 local players, CPU opponents, animated original characters, sound, vibration, PWA support and a Capacitor Android wrapper.

## Repository status
The GitHub repository has been created and the project overview committed. The source archive is being prepared for upload. The latest local source has passed Node syntax and smoke-test checks, including a fix so a player who rolls a six but has no legal move still receives the bonus roll. The source archive is not yet committed to this repository, so the Android workflow is not ready to run.

## Planned build
After the source files and `.github/workflows/android.yml` are committed, GitHub Actions can run the smoke tests and build a debug APK artifact. A debug APK is for testing, not a signed Play Store release. Online multiplayer and Play Store signing are not included.
