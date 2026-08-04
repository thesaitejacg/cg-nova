import type { PracticeSession, SessionSubtitle } from '@/features/practice/types';

export interface AvatarService {
  dispose(): Promise<void>;
  initialize(): Promise<void>;
  startSession(session: PracticeSession): Promise<void>;
  stopSession(): Promise<void>;
  updateSubtitle(subtitle: SessionSubtitle): Promise<void>;
}

export class MockAvatarService implements AvatarService {
  public async dispose(): Promise<void> {}

  public async initialize(): Promise<void> {}

  public async startSession(): Promise<void> {}

  public async stopSession(): Promise<void> {}

  public async updateSubtitle(): Promise<void> {}
}

/**
 * Future adapter for the local Android DUIX Expo module. Keeping it behind the
 * AvatarService interface prevents the feature layer from depending on DUIX.
 */
export class DuixAvatarService implements AvatarService {
  public async dispose(): Promise<void> {
    throw new Error('DUIX avatar integration is not configured yet.');
  }

  public async initialize(): Promise<void> {
    throw new Error('DUIX avatar integration is not configured yet.');
  }

  public async startSession(): Promise<void> {
    throw new Error('DUIX avatar integration is not configured yet.');
  }

  public async stopSession(): Promise<void> {
    throw new Error('DUIX avatar integration is not configured yet.');
  }

  public async updateSubtitle(): Promise<void> {
    throw new Error('DUIX avatar integration is not configured yet.');
  }
}

export const avatarService: AvatarService = new MockAvatarService();
