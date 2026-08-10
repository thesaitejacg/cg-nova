import { api } from './api'

import type { PracticeSession } from '@/features/practice/types'

export interface CreatePracticeSessionInput {
  lessonId?: string | null
  userId: string
}

export interface IdentifiedUser { id: string, email: string }

export async function identifyUserRequest(email: string): Promise<IdentifiedUser> {
  return api.post<IdentifiedUser>('/api/users/identify', { email })
}

export async function createSessionRequest(input: CreatePracticeSessionInput): Promise<PracticeSession> {
  const session = await api.post<{
    id: string
    user_id: string
    started_at: string
  }>('/api/learning/sessions', { lesson_id: input.lessonId ?? null, user_id: input.userId })

  return {
    createdAt: session.started_at,
    id: session.id,
    locale: 'en-US',
    userId: session.user_id,
  }
}

export async function endSessionRequest(sessionId: string, userId: string): Promise<void> {
  await api.post<void>(`/api/learning/sessions/${sessionId}/end`, { status: 'completed', user_id: userId })
}

export async function getSessionRequest(sessionId: string): Promise<PracticeSession> {
  return api.get<PracticeSession>(`/api/learning/sessions/${sessionId}`)
}
