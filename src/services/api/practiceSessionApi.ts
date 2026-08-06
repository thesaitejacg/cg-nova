import type { PracticeSession } from '@/features/practice/types';

import { createHttpClient, type HttpClient } from './httpClient';

export type CreatePracticeSessionInput = {
  lessonId?: string | null;
  userId: string;
};

export type IdentifiedUser = { id: string; email: string };

export interface PracticeSessionApi {
  createSession(input: CreatePracticeSessionInput): Promise<PracticeSession>;
  identifyUser(email: string): Promise<IdentifiedUser>;
  endSession(sessionId: string, userId: string): Promise<void>;
  getSession(sessionId: string): Promise<PracticeSession>;
}

export class HttpPracticeSessionApi implements PracticeSessionApi {
  public constructor(private readonly httpClient: HttpClient) {}

  public identifyUser(email: string): Promise<IdentifiedUser> {
    return this.httpClient.request<IdentifiedUser>('/api/users/identify', {
      body: JSON.stringify({ email }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
  }

  public async createSession(input: CreatePracticeSessionInput): Promise<PracticeSession> {
    const session = await this.httpClient.request<{
      id: string;
      user_id: string;
      started_at: string;
    }>('/api/learning/sessions', {
      body: JSON.stringify({ lesson_id: input.lessonId ?? null, user_id: input.userId }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
    return {
      createdAt: session.started_at,
      id: session.id,
      locale: 'en-US',
      userId: session.user_id,
    };
  }

  public async endSession(sessionId: string, userId: string): Promise<void> {
    await this.httpClient.request<void>(`/api/learning/sessions/${sessionId}/end`, {
      body: JSON.stringify({ status: 'completed', user_id: userId }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST',
    });
  }

  public getSession(sessionId: string): Promise<PracticeSession> {
    return this.httpClient.request<PracticeSession>(`/api/learning/sessions/${sessionId}`);
  }
}

export class MockPracticeSessionApi implements PracticeSessionApi {
  public async identifyUser(email: string): Promise<IdentifiedUser> {
    return { email, id: `local-user-${Date.now()}` };
  }

  public async createSession(input: CreatePracticeSessionInput): Promise<PracticeSession> {
    return {
      createdAt: new Date().toISOString(),
      id: `local-${Date.now()}`,
      locale: 'en-US',
      userId: input.userId,
    };
  }

  public async endSession(): Promise<void> {}

  public async getSession(sessionId: string): Promise<PracticeSession> {
    return {
      createdAt: new Date().toISOString(),
      id: sessionId,
      locale: 'en-US',
      userId: 'local-user',
    };
  }
}

export const practiceSessionApi: PracticeSessionApi = new HttpPracticeSessionApi(
  createHttpClient(),
);
