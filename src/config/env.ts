type Environment = Readonly<{
  apiBaseUrl: string
  /** Retained for the dormant legacy websocket service; LiveKit is the only active transport. */
  websocketUrl: string
}>

function readRequiredUrl(
  name: 'EXPO_PUBLIC_API_BASE_URL' | 'EXPO_PUBLIC_WS_URL',
  protocols: string[],
) {
  const value = name === 'EXPO_PUBLIC_API_BASE_URL'
    ? process.env.EXPO_PUBLIC_API_BASE_URL
    : process.env.EXPO_PUBLIC_WS_URL

  if (!value) {
    throw new Error(`${name} is not configured. Copy .env.example to .env and set a value.`)
  }

  const url = new URL(value)

  if (!protocols.includes(url.protocol)) {
    throw new Error(`${name} must use one of: ${protocols.join(', ')}.`)
  }

  return url.toString().replace(/\/$/, '')
}

export function getEnvironment(): Environment {
  return {
    apiBaseUrl: readRequiredUrl('EXPO_PUBLIC_API_BASE_URL', ['http:', 'https:']),
    // The websocket transport is dormant. Do not make LiveKit startup depend on its env var.
    websocketUrl: process.env.EXPO_PUBLIC_WS_URL ?? '',
  }
}
