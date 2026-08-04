# DUIX avatar bridge

This is an Android-only local Expo Module that reserves the native integration boundary for the DUIX mobile SDK.

It intentionally does not include or initialize the DUIX SDK. Every method returns an unavailable result until the SDK is provided and its Android lifecycle/rendering requirements are known.

## JavaScript contract

The module exposes `getAvailability`, `initializeAsync`, `startSessionAsync`, `setSubtitleAsync`, and `stopSessionAsync`.

Keep the application feature layer dependent on `AvatarService` in `src/services/avatar/avatarService.ts`; the future concrete adapter should call this module rather than importing DUIX directly from screen code.

## Adding the SDK later

1. Add the vendor Maven repository and dependency to `android/build.gradle`.
2. Initialize the SDK in `DuixAvatarModule.kt` using the vendor's application/activity lifecycle requirements.
3. Replace the unavailable results with native operations and events.
4. Add a native Expo view only if DUIX requires one for rendering.
5. Switch `avatarService` from `MockAvatarService` after testing in an Android development build.
