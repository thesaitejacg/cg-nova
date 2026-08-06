import { registerWebModule, NativeModule } from 'expo';

import type { DuixAvailability } from './DuixAvatar.types';

class DuixAvatarModule extends NativeModule<Record<string, never>> {
  public getAvailability(): DuixAvailability {
    return unavailable();
  }

  public isModelDownloaded(): boolean {
    return false;
  }

  public async initializeAsync(): Promise<DuixAvailability> {
    return unavailable();
  }

  public async playBundledTestAudioAsync(): Promise<void> {
    throw new Error(unavailable().reason ?? 'DUIX is unavailable.');
  }

  public async playAudioFileAsync(): Promise<void> {
    throw new Error(unavailable().reason ?? 'DUIX is unavailable.');
  }

  public async stopAudioAsync(): Promise<void> {}

  public async disposeAsync(): Promise<void> {}
}

function unavailable(): DuixAvailability {
  return { isAvailable: false, reason: 'DUIX is currently available only on Android.' };
}

export default registerWebModule(DuixAvatarModule, 'DuixAvatar');
