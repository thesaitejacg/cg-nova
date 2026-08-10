import { ApiError } from '@/services/api'

export function parseApiErrorBody(error: unknown, fallbackMessage = 'An unexpected error occurred'): string {
  if (error instanceof ApiError) {
    return error.message || fallbackMessage
  }
  if (error instanceof Error) {
    return error.message
  }
  return fallbackMessage
}
