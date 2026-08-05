# DUIX avatar bridge

This is an Android-only local Expo Module that integrates the DUIX mobile SDK.

It vendors DUIX SDK source at upstream commit `6886299ec4e0829972952810fe95853e7295b9f6`. The app downloads the DUIX base resources and Leo avatar model on first launch, then caches them in Android app storage.

## JavaScript contract

The module exposes `getAvailability`, `initializeAsync`, `playBundledTestAudioAsync`, `stopAudioAsync`, and `disposeAsync`. `DuixAvatarView` renders the native avatar and reports status events.

Keep the application feature layer dependent on `AvatarService` in `src/services/avatar/avatarService.ts`; the future concrete adapter should call this module rather than importing DUIX directly from screen code.

The included `test-audio.wav` fixture is PCM WAV at 16 kHz, 16-bit, mono—the format expected by DUIX. This is test-only; microphone streaming requires format conversion before it can drive DUIX.

See `DUIX-COMMUNITY-LICENSE` and `NOTICE`. DUIX requires visible "Powered by Duix.com" attribution and a commercial license above 1,000 MAU.
