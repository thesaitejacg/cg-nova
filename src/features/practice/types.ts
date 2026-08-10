export type PracticeSessionStatus
  = 'idle' | 'connecting' | 'ready' | 'recording' | 'speaking' | 'error'

export interface PracticeSession {
  id: string
  createdAt: string
  locale: string
  userId: string
}

export interface SessionSubtitle {
  speaker: string
  text: string
}

export interface SessionTranscript {
  speaker: 'Nova' | 'You'
  text: string
  timestamp: string
}
