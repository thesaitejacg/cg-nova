import type { PracticeSession, SessionSubtitle } from '@/features/practice/types';
import DuixAvatarModule from '../../../modules/duix-avatar';

export interface AvatarService {
  dispose(): Promise<void>;
  isModelDownloaded(): boolean;
  initialize(): Promise<void>;
  playBundledTestAudio(): Promise<void>;
  playAudioFile(uri: string): Promise<void>;
  startSession(session: PracticeSession): Promise<void>;
  stopSession(): Promise<void>;
  updateSubtitle(subtitle: SessionSubtitle): Promise<void>;
}

export class MockAvatarService implements AvatarService {
  public async dispose(): Promise<void> {}

  public isModelDownloaded(): boolean {
    return false;
  }

  public async initialize(): Promise<void> {}

  public async playBundledTestAudio(): Promise<void> {}

  public async playAudioFile(): Promise<void> {}

  public async startSession(): Promise<void> {}

  public async stopSession(): Promise<void> {}

  public async updateSubtitle(): Promise<void> {}
}

export class DuixAvatarService implements AvatarService {
  public async dispose(): Promise<void> {
    await DuixAvatarModule.disposeAsync();
  }

  public isModelDownloaded(): boolean {
    return DuixAvatarModule.isModelDownloaded();
  }

  public async initialize(): Promise<void> {
    const availability = DuixAvatarModule.getAvailability();
    if (!availability.isAvailable) {
      throw new Error(availability.reason ?? 'DUIX is unavailable.');
    }
    await DuixAvatarModule.initializeAsync();
  }

  public async playBundledTestAudio(): Promise<void> {
    await DuixAvatarModule.playBundledTestAudioAsync();
  }

  public async playAudioFile(uri: string): Promise<void> {
    await DuixAvatarModule.playAudioFileAsync(uri);
  }

  public async startSession(): Promise<void> {
    // DUIX initialization is the only setup needed for this local WAV test.
  }

  public async stopSession(): Promise<void> {
    await DuixAvatarModule.stopAudioAsync();
  }

  public async updateSubtitle(): Promise<void> {
    // Subtitle rendering is not part of the initial native WAV test.
  }
}

export const avatarService: AvatarService = new DuixAvatarService();
