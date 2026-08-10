import { create } from 'zustand'

import type {
  PracticeSession,
  PracticeSessionStatus,
  SessionSubtitle,
  SessionTranscript,
} from '@/features/practice/types'

interface SessionState {
  errorMessage: string | null
  lastRecordingUri: string | null
  session: PracticeSession | null
  status: PracticeSessionStatus
  subtitle: SessionSubtitle
  transcripts: SessionTranscript[]
  clearError: () => void
  markRecordingSaved: (uri: string | null) => void
  recordTranscript: (transcript: SessionTranscript) => void
  reset: () => void
  setError: (message: string) => void
  setSession: (session: PracticeSession) => void
  setStatus: (status: PracticeSessionStatus) => void
  setSubtitle: (subtitle: SessionSubtitle) => void
}

const initialSubtitle: SessionSubtitle = {
  speaker: 'Nova',
  text: '',
}

export const useSessionStore = create<SessionState>(set => ({
  errorMessage: null,
  lastRecordingUri: null,
  session: null,
  status: 'idle',
  subtitle: initialSubtitle,
  transcripts: [],
  clearError: () => set({ errorMessage: null }),
  markRecordingSaved: uri => set({ lastRecordingUri: uri }),
  recordTranscript: transcript => set(state => ({
    subtitle: { speaker: transcript.speaker, text: transcript.text },
    transcripts: [...state.transcripts, transcript],
  })),
  reset: () =>
    set({
      errorMessage: null,
      lastRecordingUri: null,
      session: null,
      status: 'idle',
      subtitle: initialSubtitle,
      transcripts: [],
    }),
  setError: message => set({ errorMessage: message, status: 'error' }),
  setSession: session => set({ errorMessage: null, session, status: 'ready' }),
  setStatus: status => set({ status }),
  setSubtitle: subtitle => set({ subtitle }),
}))
