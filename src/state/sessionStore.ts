import { create } from 'zustand';

import type {
  PracticeSession,
  PracticeSessionStatus,
  SessionSubtitle,
} from '@/features/practice/types';

type SessionState = {
  errorMessage: string | null;
  lastRecordingUri: string | null;
  session: PracticeSession | null;
  status: PracticeSessionStatus;
  subtitle: SessionSubtitle;
  clearError: () => void;
  markRecordingSaved: (uri: string | null) => void;
  reset: () => void;
  setError: (message: string) => void;
  setSession: (session: PracticeSession) => void;
  setStatus: (status: PracticeSessionStatus) => void;
  setSubtitle: (subtitle: SessionSubtitle) => void;
};

const initialSubtitle: SessionSubtitle = {
  speaker: 'Nova',
  text: 'Hi! I’m Nova. When you’re ready, tap the microphone and introduce yourself.',
};

export const useSessionStore = create<SessionState>((set) => ({
  errorMessage: null,
  lastRecordingUri: null,
  session: null,
  status: 'idle',
  subtitle: initialSubtitle,
  clearError: () => set({ errorMessage: null }),
  markRecordingSaved: (uri) => set({ lastRecordingUri: uri }),
  reset: () =>
    set({
      errorMessage: null,
      lastRecordingUri: null,
      session: null,
      status: 'idle',
      subtitle: initialSubtitle,
    }),
  setError: (message) => set({ errorMessage: message, status: 'error' }),
  setSession: (session) => set({ errorMessage: null, session, status: 'ready' }),
  setStatus: (status) => set({ status }),
  setSubtitle: (subtitle) => set({ subtitle }),
}));
