import { getEnvironment } from '@/config/env';

export class HttpClientError extends Error {
  public constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'HttpClientError';
  }
}

export type HttpClient = {
  request: <Response>(path: string, init?: RequestInit) => Promise<Response>;
};

export function createHttpClient(): HttpClient {
  const { apiBaseUrl } = getEnvironment();

  return {
    async request<Response>(path: string, init: RequestInit = {}): Promise<Response> {
      let response: globalThis.Response;

      try {
        response = await fetch(new URL(path, `${apiBaseUrl}/`).toString(), {
          ...init,
          headers: {
            Accept: 'application/json',
            ...init.headers,
          },
        });
      } catch {
        throw new HttpClientError('Unable to reach the server.', 'NETWORK_ERROR', 0);
      }

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const nestedError =
          body && typeof body === 'object' && 'error' in body && typeof body.error === 'object'
            ? body.error
            : null;
        const message =
          nestedError &&
          nestedError !== null &&
          'message' in nestedError &&
          typeof nestedError.message === 'string'
            ? nestedError.message
            : body &&
                typeof body === 'object' &&
                'message' in body &&
                typeof body.message === 'string'
              ? body.message
              : body &&
                  typeof body === 'object' &&
                  'detail' in body &&
                  typeof body.detail === 'string'
                ? body.detail
                : 'The request could not be completed.';

        throw new HttpClientError(message, 'HTTP_ERROR', response.status);
      }

      if (response.status === 204) {
        return undefined as Response;
      }

      return (await response.json()) as Response;
    },
  };
}
