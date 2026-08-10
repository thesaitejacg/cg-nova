import { CloudOff } from 'lucide-react-native'
import { memo, useEffect } from 'react'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { CustomText } from '@/components/ui/custom-text'
import { useTheme } from '@/theme/tokens'

import type { ReactNode } from 'react'

const BANNER_HEIGHT = 36

interface OfflineBannerProps {
  isOnline: boolean | null
}

export const OfflineBanner = memo(({ isOnline }: OfflineBannerProps): ReactNode => {
  const { colorModes, spacing } = useTheme()

  const height = useSharedValue(0)
  const opacity = useSharedValue(0)

  useEffect(() => {
    if (isOnline === null)
      return
    const targetHeight = isOnline ? 0 : BANNER_HEIGHT
    const targetOpacity = isOnline ? 0 : 1
    height.value = withTiming(targetHeight, { duration: 300 })
    opacity.value = withTiming(targetOpacity, { duration: 300 })
  }, [isOnline, height, opacity])

  const animatedStyle = useAnimatedStyle(() => ({
    height: height.value,
    opacity: opacity.value,
  }))

  return (
    <Animated.View
      style={[
        { flexDirection: 'row' },
        { justifyContent: 'center', alignItems: 'center' },
        { width: '100%', overflow: 'hidden', backgroundColor: colorModes.foreground.brandPrimary, gap: spacing.sm },
        animatedStyle,
      ]}
    >
      <CloudOff size={16} color={colorModes.text.white} />
      <CustomText variant="textSm" weight="semibold" color="white" align="center">
        You're Offline
      </CustomText>
    </Animated.View>
  )
})
