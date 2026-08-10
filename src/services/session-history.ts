import { api } from './api'

export interface SessionHistoryItem {
  ended_at: string | null
  id: string
  metadata: Record<string, unknown> | null
  started_at: string
  status: string
}

export interface SessionHistoryTurn {
  created_at: string
  speaker: 'ai' | 'assistant' | 'user'
  transcript: string
}

export interface SessionHistoryDetails {
  session: SessionHistoryItem
  turns: SessionHistoryTurn[]
}

export function listSessionHistory(): Promise<SessionHistoryItem[]> {
  return api.get<SessionHistoryItem[]>('/api/learning/sessions')
}

export function getSessionHistoryDetails(sessionId: string): Promise<SessionHistoryDetails> {
  return api.get<SessionHistoryDetails>(`/api/learning/sessions/${sessionId}`)
}
