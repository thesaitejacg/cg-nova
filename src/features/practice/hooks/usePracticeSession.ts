import { useMutation } from '@tanstack/react-query';
import { useCallback } from 'react';

import type { PracticeSession } from '@/features/practice/types';
import { getEnvironment } from '@/config/env';
import { avatarService } from '@/services/avatar/avatarService';
import { practiceSessionApi } from '@/services/api/practiceSessionApi';
import { practiceWebSocketService } from '@/services/websocket/webSocketService';
import { useSessionStore } from '@/state/sessionStore';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to start your practice session.';
}

export function usePracticeSession() {
  const setError = useSessionStore((state) => state.setError);
  const setSession = useSessionStore((state) => state.setSession);
  const setStatus = useSessionStore((state) => state.setStatus);

  const { isPending, mutateAsync } = useMutation({
    mutationFn: async (): Promise<PracticeSession> => {
      const { learnerEmail } = getEnvironment();
      const user = await practiceSessionApi.identifyUser(learnerEmail);
      const session = await practiceSessionApi.createSession({ userId: user.id });
      await avatarService.initialize();
      await avatarService.startSession(session);
      await practiceWebSocketService.connect(session.id);
      return session;
    },
    onError: (error) => setError(getErrorMessage(error)),
    onMutate: () => setStatus('connecting'),
    onSuccess: (session) => setSession(session),
  });

  const startSession = useCallback(async () => {
    await mutateAsync();
  }, [mutateAsync]);

  return {
    isStarting: isPending,
    startSession,
  };
}
