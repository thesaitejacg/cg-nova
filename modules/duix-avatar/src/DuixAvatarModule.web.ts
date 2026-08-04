import { registerWebModule, NativeModule } from 'expo';

import type { DuixAvailability } from './DuixAvatar.types';

// DuixAvatarModule is not available on the web platform.
class DuixAvatarModule extends NativeModule<Record<string, never>> {
  public getAvailability(): DuixAvailability {
    return unavailable();
  }

  public async initializeAsync(): Promise<DuixAvailability> {
    return unavailable();
  }

  public async setSubtitleAsync(): Promise<DuixAvailability> {
    return unavailable();
  }

  public async startSessionAsync(): Promise<DuixAvailability> {
    return unavailable();
  }

  public async stopSessionAsync(): Promise<DuixAvailability> {
    return unavailable();
  }
}

function unavailable(): DuixAvailability {
  return { isAvailable: false, reason: 'DUIX is only planned for the Android native build.' };
}

export default registerWebModule(DuixAvatarModule, 'DuixAvatar');
