import { StyleSheet } from 'react-native'

import type { useTheme } from '@/theme/tokens'

export function createStyles(theme: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.colorModes.background.primary,
      flex: 1,
      padding: 24,
      paddingTop: 64,
    },
    header: {
      color: theme.colorModes.text.primary,
      fontSize: 28,
      fontWeight: '700',
      marginBottom: 32,
    },
    profileSection: {
      alignItems: 'center',
      backgroundColor: theme.colorModes.background.secondary,
      borderRadius: 16,
      marginBottom: 32,
      padding: 24,
    },
    avatarPlaceholder: {
      alignItems: 'center',
      backgroundColor: theme.colorModes.background.brandPrimary,
      borderRadius: 40,
      height: 80,
      justifyContent: 'center',
      marginBottom: 16,
      width: 80,
    },
    avatarText: {
      color: theme.colorModes.foreground.brandPrimary,
      fontSize: 32,
      fontWeight: 'bold',
    },
    userName: {
      color: theme.colorModes.text.primary,
      fontSize: 20,
      fontWeight: '600',
      marginBottom: 4,
    },
    userEmail: {
      color: theme.colorModes.text.secondary,
      fontSize: 16,
    },
    logoutButton: {
      alignItems: 'center',
      backgroundColor: theme.colorModes.background.errorPrimary,
      borderRadius: 12,
      padding: 16,
    },
    logoutText: {
      color: theme.colorModes.text.errorPrimary,
      fontSize: 16,
      fontWeight: '600',
    },
  })
}
