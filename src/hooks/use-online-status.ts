// Network connectivity management.
// Syncs @tanstack/react-query's onlineManager with the device's real network
// state so queries automatically retry when connectivity is restored.
// Also exposes a hook to read the current online/offline status.
import NetInfo from '@react-native-community/netinfo'
import { onlineManager } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'

import type { NetInfoState } from '@react-native-community/netinfo'

type OnlineStatus = boolean | null

let currentStatus: OnlineStatus = null
let netInfoUnsubscribe: (() => void) | null = null
const listeners = new Set<() => void>()

function readOnlineStatus(state: NetInfoState): boolean {
  return !!state.isConnected && state.isInternetReachable !== false
}

function emitOnlineStatus(state: NetInfoState) {
  const nextStatus = readOnlineStatus(state)
  if (currentStatus === nextStatus)
    return

  currentStatus = nextStatus
  listeners.forEach(listener => listener())
}

function subscribeToOnlineStatus(listener: () => void) {
  listeners.add(listener)

  if (!netInfoUnsubscribe) {
    netInfoUnsubscribe = NetInfo.addEventListener(emitOnlineStatus)
  }

  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && netInfoUnsubscribe) {
      netInfoUnsubscribe()
      netInfoUnsubscribe = null
    }
  }
}

// ─── Configure TanStack Query online manager ──────────────────────────────────
// This runs once at module import time and keeps React Query in sync with NetInfo.
onlineManager.setEventListener((setOnline) => {
  const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
    setOnline(readOnlineStatus(state))
  })
  return unsubscribe
})

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * Returns the current network connectivity status.
 * `true` when online, `false` when offline, `null` while the initial check is pending.
 *
 * Shares a single NetInfo subscription across mounted UI consumers.
 */
export function useOnlineStatus(): OnlineStatus {
  return useSyncExternalStore(
    subscribeToOnlineStatus,
    () => currentStatus,
    () => currentStatus,
  )
}
