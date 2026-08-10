type Environment = Readonly<{
  apiBaseUrl: string
  learnerEmail: string
  voiceTransport: 'legacy' | 'livekit'
  websocketUrl: string
}>

function readRequiredUrl(
  name: 'EXPO_PUBLIC_API_BASE_URL' | 'EXPO_PUBLIC_WS_URL',
  protocols: string[],
) {
  const value
    = name === 'EXPO_PUBLIC_API_BASE_URL'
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
  const learnerEmail = process.env.EXPO_PUBLIC_LEARNER_EMAIL
  if (!learnerEmail) {
    throw new Error(
      'EXPO_PUBLIC_LEARNER_EMAIL is not configured. Copy .env.example to .env and set a value.',
    )
  }

  return {
    apiBaseUrl: readRequiredUrl('EXPO_PUBLIC_API_BASE_URL', ['http:', 'https:']),
    learnerEmail,
    voiceTransport: process.env.EXPO_PUBLIC_VOICE_TRANSPORT === 'legacy' ? 'legacy' : 'livekit',
    websocketUrl: readRequiredUrl('EXPO_PUBLIC_WS_URL', ['ws:', 'wss:']),
  }
}
