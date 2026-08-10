import React from 'react'
import { Pressable, Text, View } from 'react-native'

import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme/tokens'

import { createStyles } from './settings.styles'

export default function SettingsScreen() {
  const theme = useTheme()
  const styles = createStyles(theme)
  const { user, clearAuth } = useAuthStore()

  const handleLogout = async () => {
    await clearAuth()
  }

  // Fallback initial
  const getInitial = () => {
    if (user?.email)
      return user.email[0].toUpperCase()
    return 'U'
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Settings</Text>

      <View style={styles.profileSection}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>{getInitial()}</Text>
        </View>
        <Text style={styles.userName}>{user?.email?.split('@')[0] || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      <Pressable onPress={handleLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  )
}
