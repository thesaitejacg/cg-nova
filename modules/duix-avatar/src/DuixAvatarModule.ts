import { NativeModule, requireNativeModule } from 'expo';

import type { DuixAvailability } from './DuixAvatar.types';

declare class DuixAvatarModule extends NativeModule<Record<string, never>> {
  getAvailability(): DuixAvailability;
  isModelDownloaded(): boolean;
  initializeAsync(): Promise<DuixAvailability>;
  playBundledTestAudioAsync(): Promise<void>;
  playAudioFileAsync(uri: string): Promise<void>;
  stopAudioAsync(): Promise<void>;
  disposeAsync(): Promise<void>;
}

export default requireNativeModule<DuixAvatarModule>('DuixAvatar');
