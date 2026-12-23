# LUDO MASTERS

A mobile-first 2D Ludo game built with HTML, SVG and JavaScript, packaged for Android using Capacitor.

## Current playable features

- Local pass-and-play for 2, 3 or 4 players.
- Four tokens per player and four color-coded home areas.
- Play against CPU opponents (four-player CPU match).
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
npm test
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

The automated Node test suite currently checks key source-level invariants and interface wiring, including player modes, token count, base entry, exact finish, safe-square/capture handling, three-six cancellation, bonus-turn conditions, winner condition, CPU wiring and required DOM elements.

These are regression checks, not a replacement for full interactive gameplay testing on real devices. Manual testing is still required for touch interaction, visual layout, sound behavior and complete matches.

## Not included yet

- Online multiplayer, matchmaking, accounts or a server.
- Play Store release signing and publishing.
- Online multiplayer, matchmaking, accounts or a server.
- Play Store release signing and publishing.
- Verified physical-device test coverage across Android versions and screen sizes.

## Project links

- Repository: https://github.com/adikr50-sudo/ludo-masters
- Android build workflow: https://github.com/adikr50-sudo/ludo-masters/actions/workflows/android.yml
