# My Outfit Vibee App

An iOS-first mobile MVP for turning outfit uploads into a personal style profile.

## MVP scope

- Upload outfit photos from the phone
- Link Instagram or TikTok photo posts
- Generate a profile view after at least one outfit upload
- Show color palettes and aesthetic names inferred from outfits
- Highlight most loved pieces
- List recent outfits
- Show a per-outfit breakdown of each detected piece

## Stack

- Expo
- React Native
- TypeScript

This is intentionally cross-platform so the same codebase can expand to Android later.

## Current project shape

- `App.tsx`: single-screen MVP shell
- `src/data/mvpData.ts`: seeded product data for early UI and flow validation

## Run locally

The current scaffold was created with Expo SDK 54 / React Native 0.81, which expects Node 20.19.4 or newer.

1. Upgrade Node to `>= 20.19.4`
2. `cd my-outfit-vibee-app`
3. `npm start`
4. Press `i` to launch iOS in the simulator

## Suggested next product steps

- Add a real upload flow for camera roll images
- Add a link parser and validation for Instagram and TikTok photo posts
- Persist uploaded outfits locally first, then move to a backend
- Add image analysis to extract outfit pieces and style attributes
- Replace seeded profile insights with computed user data
