import type { PracticeSession } from '@/features/practice/types';

import type { HttpClient } from './httpClient';

export type CreatePracticeSessionInput = {
  locale: string;
};

export interface PracticeSessionApi {
  createSession(input: CreatePracticeSessionInput): Promise<PracticeSession>;
  endSession(sessionId: string): Promise<void>;
  getSession(sessionId: string): Promise<PracticeSession>;
}

export class HttpPracticeSessionApi implements PracticeSessionApi {
  public constructor(private readonly httpClient: HttpClient) {}

  public createSession(input: CreatePracticeSessionInput): Promise<PracticeSession> {
    return this.httpClient.request<PracticeSession>('/practice-sessions', {
      body: JSON.stringify(input),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
  }

  public async endSession(sessionId: string): Promise<void> {
    await this.httpClient.request<void>(`/practice-sessions/${sessionId}`, { method: 'DELETE' });
  }

  public getSession(sessionId: string): Promise<PracticeSession> {
    return this.httpClient.request<PracticeSession>(`/practice-sessions/${sessionId}`);
  }
}

export class MockPracticeSessionApi implements PracticeSessionApi {
  public async createSession(input: CreatePracticeSessionInput): Promise<PracticeSession> {
    return {
      createdAt: new Date().toISOString(),
      id: `local-${Date.now()}`,
      locale: input.locale,
    };
  }

  public async endSession(): Promise<void> {}

  public async getSession(sessionId: string): Promise<PracticeSession> {
    return {
      createdAt: new Date().toISOString(),
      id: sessionId,
      locale: 'en-US',
    };
  }
}

// Replace this with HttpPracticeSessionApi(createHttpClient()) when the backend contract is available.
export const practiceSessionApi: PracticeSessionApi = new MockPracticeSessionApi();
