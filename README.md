# LUDO MASTERS

A mobile-first **2D** Ludo game built with HTML, SVG and JavaScript, packaged for Android using Capacitor.

## Current playable features

- Local pass-and-play for 2, 3 or 4 players.
- Human-versus-CPU matches with 2, 3 or 4 total seats.
- Four tokens per player and four color-coded home areas.
- Dice roll animation, optional sound, legal-move highlighting and move hints.
- Token capture, safe squares, exact-count finish and winner screen.
- Bonus roll after a six, a capture, or reaching home.
- Three consecutive sixes cancel the current turn.
- Responsive board layout for mobile screens.
- Locked 3D Gold Premium branding across the game header, opening dialog, PWA icon and generated Android launcher icon.
- Local match statistics, recent winner history and favorite player seats saved on the device.

## Run locally

Requirements: Node.js 22 or newer and npm.

```sh
npm install
npx playwright install chromium
npm run check
```

Open `www/index.html` through a local static web server to play in a browser. Do not open it as a `file://` URL if browser restrictions prevent scripts or assets from loading.

## Android debug APK

The GitHub Actions workflow builds a **debug APK** on pushes to `main` and on manual workflow dispatch.

1. Open the Actions page: https://github.com/adikr50-sudo/ludo-masters/actions
2. Select the latest successful **Build Android APK** run.
3. Download the `LUDO-MASTERS-debug-apk` artifact.
4. Extract the APK and install it on an Android test device. Android may ask you to allow installation from that source.

A debug APK is for testing. It is not a Play Store-ready signed release.

## Validation

The workflow runs source-level regression tests and a real Chromium mobile-viewport smoke test. The browser test opens the app, checks the board rendering, verifies 2-seat and 3-seat CPU modes plus 4-player local mode, exercises sound settings and navigation, checks for uncaught browser errors, and captures a mobile screenshot artifact named `LUDO-MASTERS-browser-screenshot`.

These automated checks do not complete a full Ludo match and are not a replacement for interactive gameplay testing on physical Android devices.

## Not included yet

- True 3D character models or a 3D-rendered board; current characters and board are 2D SVG artwork.
- Online multiplayer, matchmaking, accounts or a server.
- Play Store release signing and publishing.
- Verified physical-device test coverage across Android versions and screen sizes.
- Verified APK size target of 25 MB or more.

## Project links

- Repository: https://github.com/adikr50-sudo/ludo-masters
- Android build workflow: https://github.com/adikr50-sudo/ludo-masters/actions/workflows/android.yml
