# LUDO MASTERS — Locked Visual Design & Delivery Requirements

Status: APPROVED / LOCKED by the user on 2026-12-23.

## Source of truth
The user-approved blue-and-white premium LUDO MASTERS mobile mockup shown in the conversation is the sole visual reference. Match its composition as closely as practical. Do not substitute the current prototype UI or invent a new theme. Do not alter the approved reference's layout, colors, board placement, player cards, character style, dice/buttons, header, controls, or bottom navigation without explicit user approval.

## Locked visual requirements
- Blue-and-white premium mobile presentation.
- Header with LUDO MASTERS crown branding, settings and sound controls as shown.
- Four player cards positioned around the board as shown, with each player's own dice.
- Four-quadrant red, green, blue and yellow Ludo board with matching paths and tokens.
- Four distinct full-body 3D/chibi-style player characters, one consistent character per color.
- Dice, roll controls, animations, buttons, player cards and bottom navigation should match the approved mockup.
- Responsive mobile layout; preserve the mockup's hierarchy and spacing on supported screen sizes.
- Any additional screens must use the same visual language and must not redesign the approved game screen.

## Required playable features
- Offline play.
- 2-, 3- and 4-player local modes.
- Human-versus-CPU mode.
- Correct Ludo rules: dice, legal moves, token entry, movement, safe squares, captures, exact home finish, turn/bonus rules and win state.
- Functional controls, settings, sound effects and animations.
- Installable Android APK.
- Verify gameplay and UI behavior; distinguish automated source checks from actual device testing.

## Android delivery constraint
The user's previously stated APK download-size target is at least 25 MB, preferably 30–40 MB, achieved through genuine game assets and functionality rather than artificial padding. Report the actual resulting APK size; do not claim this target is met until measured.

## Engineering / reporting rules
- Preserve existing working logic and repository history; inspect before changing.
- Do not claim pixel-perfect equivalence where the implementation differs. Aim for the closest practical match to the approved reference.
- Do not claim a feature is implemented or tested without evidence.
- Run automated checks and Android build after relevant changes; inspect screenshots at mobile sizes and test on an Android device when available.
- Report honest completion percentage with completed, remaining, and verified items. A successful debug APK build alone does not mean the game is complete or release-ready.
- No visual redesign without the user's explicit approval.
