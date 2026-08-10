import { Redirect } from 'expo-router'

import { useAuthStore } from '@/stores/auth-store'

export default function Index() {
  const user = useAuthStore(state => state.user)

  if (user) {
    return <Redirect href={'/(app)/(tabs)/home' as never} />
  }

  return <Redirect href={'/(auth)/login' as never} />
}
