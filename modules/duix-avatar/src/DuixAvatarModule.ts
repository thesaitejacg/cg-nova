import { NativeModule, requireNativeModule } from 'expo';

import type { DuixAvailability } from './DuixAvatar.types';

declare class DuixAvatarModule extends NativeModule<Record<string, never>> {
  getAvailability(): DuixAvailability;
  initializeAsync(): Promise<DuixAvailability>;
  setSubtitleAsync(text: string): Promise<DuixAvailability>;
  startSessionAsync(sessionId: string): Promise<DuixAvailability>;
  stopSessionAsync(): Promise<DuixAvailability>;
}

export default requireNativeModule<DuixAvatarModule>('DuixAvatar');
