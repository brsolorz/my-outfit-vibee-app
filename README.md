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

- `App.tsx`: MVP screen with local save flow
- `src/types/outfit.ts`: shared outfit and profile types
- `src/services/outfitRepository.ts`: local persistence layer and backend-ready repository API
- `src/lib/profile.ts`: profile derivation from saved outfits
- `src/data/seedOutfits.ts`: first-run seed records

## Run locally

The current scaffold was created with Expo SDK 54 / React Native 0.81, which expects Node 20.19.4 or newer.

1. Upgrade Node to `>= 20.19.4`
2. `cd my-outfit-vibee-app`
3. `npm start`
4. Press `i` to launch iOS in the simulator

## Suggested next product steps

- Add a real upload flow for camera roll images
- Add a link parser and validation for Instagram and TikTok photo posts
- Replace local storage with Supabase or Firebase using the same repository interface
- Add image analysis to extract outfit pieces and style attributes
- Add auth so saved outfits are tied to a real user account

## Current upload support

- `Phone`: choose an image from the photo library and save it with the outfit record
- `Instagram` and `TikTok`: placeholder text-based records only for now
