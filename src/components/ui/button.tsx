/* eslint-disable complexity */
import * as Haptics from 'expo-haptics'
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, Text } from 'react-native'

import { useTheme } from '@/theme/tokens'

import type { ThemeColors, ThemeRadius } from '@/theme/tokens'
import type { StyleProp, TextStyle, ViewStyle } from 'react-native'

export interface ButtonProps {
  title?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  loading?: boolean
  disabled?: boolean
  onPress?: () => void
  variant?:
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'link-color'
    | 'link-gray'
    | 'destructive-primary'
    | 'destructive-secondary'
    | 'destructive-tertiary'
    | 'destructive-link-color'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  style?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextStyle>
  durationSeconds?: number
  cooldownTrigger?: number | string
}

function getButtonTheme(
  variant: ButtonProps['variant'] = 'primary',
  colorModes: ThemeColors,
) {
  switch (variant) {
    case 'secondary':
      return { backgroundColor: colorModes.background.primary, color: colorModes.text.secondary, borderWidth: 1, borderColor: colorModes.border.primary }
    case 'tertiary':
      return { backgroundColor: 'transparent', color: colorModes.text.secondary, borderWidth: 0, borderColor: 'transparent' }
    case 'link-color':
      return { backgroundColor: 'transparent', color: colorModes.text.brandPrimary, borderWidth: 0, borderColor: 'transparent' }
    case 'link-gray':
      return { backgroundColor: 'transparent', color: colorModes.text.secondary, borderWidth: 0, borderColor: 'transparent' }
    case 'destructive-primary':
      return { backgroundColor: colorModes.background.errorSolid, color: colorModes.text.primaryOnBrand, borderWidth: 0, borderColor: 'transparent' }
    case 'destructive-secondary':
      return { backgroundColor: colorModes.background.primary, color: colorModes.text.errorPrimary, borderWidth: 1, borderColor: colorModes.border.error }
    case 'destructive-tertiary':
    case 'destructive-link-color':
      return { backgroundColor: 'transparent', color: colorModes.text.errorPrimary, borderWidth: 0, borderColor: 'transparent' }
    case 'primary':
    default:
      return { backgroundColor: colorModes.background.brandSolid, color: colorModes.text.primaryOnBrand, borderWidth: 0, borderColor: 'transparent' }
  }
}

function getSizeStyles(size: string, radius: ThemeRadius) {
  switch (size) {
    case 'xs':
      return { paddingVertical: 6, paddingHorizontal: 10, borderRadius: radius.md, gap: 4 }
    case 'sm':
      return { paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.md, gap: 4 }
    case 'lg':
      return { paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.md, gap: 6 }
    case 'xl':
      return { paddingVertical: 12, paddingHorizontal: 18, borderRadius: radius.md, gap: 6 }
    case 'md':
    default:
      return { paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.md, gap: 4 }
  }
}

const baseStyle: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  alignSelf: 'center',
}

function computeSeconds(durationSeconds?: number, cooldownTrigger?: number | string): number {
  if (!cooldownTrigger)
    return 0
  const triggerMs = typeof cooldownTrigger === 'number' ? cooldownTrigger : Number(cooldownTrigger)
  if (!Number.isNaN(triggerMs) && triggerMs > 0) {
    return Math.max(0, (durationSeconds || 60) - Math.floor((Date.now() - triggerMs) / 1000))
  }
  return 0
}

function useButtonCooldown(durationSeconds?: number, cooldownTrigger?: number | string) {
  const [secondsLeft, setSecondsLeft] = useState(() => computeSeconds(durationSeconds, cooldownTrigger))

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    setSecondsLeft(computeSeconds(durationSeconds, cooldownTrigger))
  }, [cooldownTrigger, durationSeconds])

  useEffect(() => {
    const initial = computeSeconds(durationSeconds, cooldownTrigger)
    if (initial <= 0)
      return

    const interval = setInterval(() => {
      const remaining = computeSeconds(durationSeconds, cooldownTrigger)
      setSecondsLeft(remaining)
      if (remaining <= 0)
        clearInterval(interval)
    }, 1000)

    return () => clearInterval(interval)
  }, [cooldownTrigger, durationSeconds])

  return secondsLeft
}

export const Button = memo(({
  title,
  leftIcon,
  rightIcon,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  style,
  textStyle,
  durationSeconds,
  cooldownTrigger,
}: ButtonProps) => {
  const { radius, colorModes, typography } = useTheme()
  const secondsLeft = useButtonCooldown(durationSeconds, cooldownTrigger)
  const isDisabled = disabled || loading || secondsLeft > 0

  const handlePress = useCallback(() => {
    if (!isDisabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
      onPress?.()
    }
  }, [isDisabled, onPress])

  const variantStyles = useMemo(() => getButtonTheme(variant, colorModes), [variant, colorModes])
  const sizeStyles = useMemo(() => getSizeStyles(size, radius), [size, radius])
  const isLinkVariant = variant.includes('link')

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      style={({ pressed }) => [
        baseStyle,
        { opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1 },
        variantStyles,
        sizeStyles,
        isLinkVariant ? { paddingHorizontal: 0, paddingVertical: 0 } : {},
        style,
      ]}
    >
      {loading
        ? (
            <ActivityIndicator color={variantStyles.color} size="small" />
          )
        : (
            <>
              {leftIcon}
              {title && (
                <Text
                  style={[
                    {
                      fontFamily: typography.fontFamily.interSemiBold,
                      fontSize: typography.fontSize.sm, // 14px across all button sizes
                      lineHeight: typography.lineHeight[20],
                      color: variantStyles.color,
                    },
                    textStyle,
                  ]}
                >
                  {title}
                  {secondsLeft > 0 ? ` (${secondsLeft}s)` : ''}
                </Text>
              )}
              {rightIcon}
            </>
          )}
    </Pressable>
  )
})
