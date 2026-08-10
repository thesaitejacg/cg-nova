import { Redirect, Stack } from 'expo-router'

import { useAuthStore } from '@/stores/auth-store'

export default function AppLayout() {
  const user = useAuthStore(state => state.user)

  if (!user) {
    return <Redirect href={'/(auth)/login' as never} />
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="practice" />
      <Stack.Screen name="history/[sessionId]" />
    </Stack>
  )
}
