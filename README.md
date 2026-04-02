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
- `server/index.js`: Express proxy for Photoroom background removal
- `src/services/backgroundRemoval.ts`: mobile client for the local background-removal server

## Run locally

Basic app development can still use Expo Go, but the native crop flow now requires an Expo development build.

The current scaffold was created with Expo SDK 54 / React Native 0.81, which expects Node 20.19.4 or newer.

1. Upgrade Node to `>= 20.19.4`
2. `cd my-outfit-vibee-app`
3. Copy `.env.example` to `.env` and set:
   `PHOTOROOM_API_KEY`
   `EXPO_PUBLIC_API_BASE_URL=http://YOUR_LOCAL_IP:3001`
4. Run the background-removal server:
   `npm run server`
5. In a second terminal, run:
   `npm start`
6. Press `i` to launch iOS in the simulator

For a physical phone, `EXPO_PUBLIC_API_BASE_URL` must point to your computer's local network IP, not `localhost`.

## Native crop setup

The app now uses `react-native-image-crop-picker` for cropping. That library requires native code, so `Crop photo` will only work inside a development build, not plain Expo Go.

1. Install EAS CLI if needed:
   `npm install -g eas-cli`
2. Log in:
   `eas login`
3. Configure the project once:
   `eas build:configure`
4. Create the iOS development build:
   `eas build --profile development --platform ios`
5. Install that build on your iPhone, then launch the project through the development client instead of Expo Go.

`eas.json` is already included with a `development` profile for this flow.

## Suggested next product steps

- Add a real upload flow for camera roll images
- Add a link parser and validation for Instagram and TikTok photo posts
- Replace local storage with Supabase or Firebase using the same repository interface
- Add image analysis to extract outfit pieces and style attributes
- Add auth so saved outfits are tied to a real user account

## Current upload support

- `Phone`: choose an image from the photo library and save it with the outfit record
- `Instagram` and `TikTok`: placeholder text-based records only for now
