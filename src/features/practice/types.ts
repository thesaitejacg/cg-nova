export type PracticeSessionStatus = 'idle' | 'connecting' | 'ready' | 'recording' | 'error';

export type PracticeSession = {
  id: string;
  createdAt: string;
  locale: string;
  userId: string;
};

export type SessionSubtitle = {
  speaker: string;
  text: string;
};
