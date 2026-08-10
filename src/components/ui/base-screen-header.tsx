import * as Haptics from 'expo-haptics'
import { Image } from 'expo-image'
import { router, useLocalSearchParams } from 'expo-router'
import { Bell, ChevronLeft } from 'lucide-react-native'
import React, { memo } from 'react'
import { Platform, TouchableOpacity, View } from 'react-native'

import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme/tokens'

interface HeaderConfigProps {
  title?: string
  hasHeader: boolean
  headerLeft?: () => React.ReactNode
  headerRight?: () => React.ReactNode
}

export const HeaderBackButton = memo(() => {
  const { colorModes, spacing } = useTheme()
  const { backTo } = useLocalSearchParams<{ backTo?: string }>()
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {})
        if (backTo) {
          router.push(backTo as never)
        }
        else {
          router.back()
        }
      }}
      style={{
        marginRight: spacing.md,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <ChevronLeft size={24} color={colorModes.foreground.tertiary} />
    </TouchableOpacity>
  )
})

const HeaderNotificationButton = memo(() => {
  const { colorModes, spacing, radius } = useTheme()
  const isIOS = Platform.OS === 'ios'

  const buttonStyle = isIOS
    ? {
        width: 36,
        height: 36,
        padding: 0,
        backgroundColor: 'transparent',
        justifyContent: 'center' as const,
        alignItems: 'center' as const,
        position: 'relative' as const,
      }
    : {
        padding: spacing.md,
        borderWidth: 1,
        borderColor: colorModes.border.secondary,
        borderRadius: radius.md,
        backgroundColor: colorModes.background.primary,
        justifyContent: 'center' as const,
        alignItems: 'center' as const,
        position: 'relative' as const,
      }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {})
      }}
      style={buttonStyle}
    >
      <Bell size={18} color={colorModes.foreground.tertiary} />
    </TouchableOpacity>
  )
})

HeaderNotificationButton.displayName = 'HeaderNotificationButton'

const HeaderAvatarButton = memo(() => {
  const user = useAuthStore(state => state.user)

  const avatarUrl = React.useMemo(() => {
    const avatarSeed = user?.email || 'User'
    return `https://api.dicebear.com/9.x/initials/png?seed=${encodeURIComponent(avatarSeed)}&size=256&radius=50`
  }, [user])

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {})
        router.push('/(app)/(tabs)/settings')
      }}
    >
      <Image
        source={{ uri: avatarUrl }}
        style={{ width: 36, height: 36, borderRadius: 18 }}
        contentFit="cover"
        transition={200}
      />
    </TouchableOpacity>
  )
})

HeaderAvatarButton.displayName = 'HeaderAvatarButton'

export const HeaderRightControls = memo(() => {
  const { spacing } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <HeaderNotificationButton />
      <HeaderAvatarButton />
    </View>
  )
})

export const HeaderLogo = memo(() => {
  return (
    <View style={{ height: 24, width: 90, justifyContent: 'center' }}>
    </View>
  )
})

export function HeaderConfig(_props: HeaderConfigProps) {
  return null
}
