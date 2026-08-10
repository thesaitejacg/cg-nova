import * as SecureStore from 'expo-secure-store'
import { create } from 'zustand'

export interface UserProfile {
  id: string
  email: string
}

interface AuthState {
  accessToken: string | null
  isInitialized: boolean
  refreshToken: string | null
  user: UserProfile | null
  clearAuth: () => Promise<void>
  initialize: () => Promise<void>
  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => Promise<void>
  updateAccessToken: (accessToken: string) => Promise<void>
}

const USER_KEY = 'auth_user'
const ACCESS_TOKEN_KEY = 'auth_access_token'
const REFRESH_TOKEN_KEY = 'auth_refresh_token'

export const useAuthStore = create<AuthState>(set => ({
  accessToken: null,
  isInitialized: false,
  refreshToken: null,
  user: null,

  initialize: async () => {
    try {
      const [userStr, accessToken, refreshToken] = await Promise.all([
        SecureStore.getItemAsync(USER_KEY),
        SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
      ])

      const user = userStr ? (JSON.parse(userStr) as UserProfile) : null

      set({
        accessToken,
        isInitialized: true,
        refreshToken,
        user,
      })
    }
    catch {
      set({ isInitialized: true })
    }
  },

  setAuth: async (user, accessToken, refreshToken) => {
    try {
      await Promise.all([
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
        SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
        SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
      ])
      set({ accessToken, refreshToken, user })
    }
    catch (e) {
      console.error('Failed to save auth state', e)
    }
  },

  updateAccessToken: async (accessToken) => {
    try {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken)
      set({ accessToken })
    }
    catch (e) {
      console.error('Failed to update access token', e)
    }
  },

  clearAuth: async () => {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(USER_KEY),
        SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      ])
      set({ accessToken: null, refreshToken: null, user: null })
    }
    catch (e) {
      console.error('Failed to clear auth state', e)
    }
  },
}))
