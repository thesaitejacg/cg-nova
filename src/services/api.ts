import { getEnvironment } from '@/config/env'
import { useAuthStore } from '@/stores/auth-store'

export class ApiError extends Error {
  public constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Simple lock to prevent multiple simultaneous refresh calls
let isRefreshing = false
const REQUEST_TIMEOUT_MS = 15_000

let refreshSubscribers: ((token: string | null) => void)[] = []

function subscribeTokenRefresh(cb: (token: string | null) => void) {
  refreshSubscribers.push(cb)
}

function onRefreshed(token: string | null) {
  refreshSubscribers.map(cb => cb(token))
  refreshSubscribers = []
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<globalThis.Response> {
  const controller = new AbortController()
  const onAbort = () => controller.abort()
  init.signal?.addEventListener('abort', onAbort)
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    return await fetch(url, { ...init, signal: controller.signal })
  }
  finally {
    clearTimeout(timeout)
    init.signal?.removeEventListener('abort', onAbort)
  }
}

async function makeRequest(
  path: string,
  init: RequestInit = {},
): Promise<globalThis.Response> {
  const { apiBaseUrl } = getEnvironment()
  const { accessToken } = useAuthStore.getState()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  try {
    return await fetchWithTimeout(new URL(path, `${apiBaseUrl}/`).toString(), {
      ...init,
      headers,
    })
  }
  catch (error) {
    if (error instanceof Error && error.name === 'AbortError')
      throw new ApiError('The request timed out. Please try again.', 'TIMEOUT', 408)
    throw new ApiError('Unable to reach the server.', 'NETWORK_ERROR', 0)
  }
}

async function handleRefresh(): Promise<string | null> {
  const { apiBaseUrl } = getEnvironment()
  const { refreshToken, clearAuth, setAuth, user } = useAuthStore.getState()

  if (!refreshToken || !user) {
    await clearAuth()
    return null
  }

  if (!isRefreshing) {
    isRefreshing = true
    try {
      const response = await fetchWithTimeout(new URL('/api/auth/refresh', `${apiBaseUrl}/`).toString(), {
        body: JSON.stringify({ refresh_token: refreshToken }),
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Refresh failed')
      }

      const body = (await response.json()) as {
        data: { access_token: string, refresh_token: string }
      }
      await setAuth(user, body.data.access_token, body.data.refresh_token)
      isRefreshing = false
      onRefreshed(body.data.access_token)
      return body.data.access_token
    }
    catch {
      isRefreshing = false
      await clearAuth()
      onRefreshed(null)
      return null
    }
  }

  return new Promise((resolve) => {
    subscribeTokenRefresh((token) => {
      resolve(token)
    })
  })
}

function parseErrorMessage(body: unknown): string {
  if (!body || typeof body !== 'object') {
    return 'The request could not be completed.'
  }

  const b = body as Record<string, unknown>
  const err = b.error as Record<string, unknown> | undefined

  if (typeof err?.message === 'string')
    return err.message
  if (typeof b.message === 'string')
    return b.message
  if (typeof b.detail === 'string')
    return b.detail

  return 'The request could not be completed.'
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response = await makeRequest(path, init)

  // Handle 401 Unauthorized, but exclude auth paths to avoid infinite loops
  if (
    response.status === 401
    && !path.startsWith('/api/auth/login')
    && !path.startsWith('/api/auth/refresh')
  ) {
    const newAccessToken = await handleRefresh()
    if (newAccessToken) {
      response = await makeRequest(path, init)
    }
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const message = parseErrorMessage(body)
    throw new ApiError(message, 'HTTP_ERROR', response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, { ...init, method: 'GET' }),
  post: <T>(path: string, body: unknown, init?: RequestInit) => request<T>(path, {
    ...init,
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  }),
  put: <T>(path: string, body: unknown, init?: RequestInit) => request<T>(path, {
    ...init,
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  }),
  delete: <T>(path: string, init?: RequestInit) => request<T>(path, { ...init, method: 'DELETE' }),
}
