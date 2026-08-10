import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import React, { useEffect } from 'react'

import { AppProviders } from '@/bootstrap/providers'
import { ErrorBoundary } from '@/components/error-boundary'
import { ToastProvider } from '@/components/ui/toast/toast-provider'
import { useAuthStore } from '@/stores/auth-store'

export default function RootLayout() {
  const { isInitialized, initialize } = useAuthStore()

  useEffect(() => {
    void initialize()
  }, [initialize])

  if (!isInitialized)
    return null

  return (
    <ErrorBoundary>
      <AppProviders>
        <ToastProvider>
          <Stack screenOptions={{ headerShown: false }} />
          <StatusBar style="auto" />
        </ToastProvider>
      </AppProviders>
    </ErrorBoundary>
  )
}
