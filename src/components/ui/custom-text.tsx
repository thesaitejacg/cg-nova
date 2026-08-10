/* eslint-disable complexity, style/max-statements-per-line */
import React from 'react'
import { Text as RNText } from 'react-native'

import { useTheme } from '@/theme/tokens'

import type { ThemeTypography } from '@/theme/tokens'
import type { TextProps as RNTextProps, TextStyle } from 'react-native'

type TextVariant = keyof ThemeTypography

export interface CustomTextProps extends RNTextProps {
  variant?: TextVariant
  color?: 'primary' | 'secondary' | 'muted' | 'accent' | 'danger' | 'success' | 'warning' | 'white' | 'black'
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
  align?: 'left' | 'center' | 'right' | 'justify'
  children?: React.ReactNode
}

export function CustomText({
  variant = 'textMd',
  color = 'primary',
  weight,
  align,
  style,
  children,
  ...props
}: CustomTextProps) {
  const { typography, colorModes } = useTheme()

  const resolvedColor = (() => {
    switch (color) {
      case 'primary': return colorModes.text.primary
      case 'secondary': return colorModes.text.secondary
      case 'muted': return colorModes.text.placeholder
      case 'accent': return colorModes.foreground.brandPrimary
      case 'danger': return colorModes.foreground.errorPrimary
      case 'success': return colorModes.foreground.successPrimary
      case 'warning': return colorModes.foreground.warningPrimary
      case 'white': return colorModes.text.white
      case 'black': return colorModes.text.primary
      default: return colorModes.text.primary
    }
  })()

  const resolvedWeight = (() => {
    if (!weight)
      return undefined
    switch (weight) {
      case 'regular': return '400' as const
      case 'medium': return '500' as const
      case 'semibold': return '600' as const
      case 'bold': return '700' as const
    }
  })()

  const textStyle: TextStyle = {
    ...typography[variant],
    color: resolvedColor,
    ...(align ? { textAlign: align } : {}),
  }

  // Cross-platform font mapping: use exact font families for Inter weights
  const finalWeight = resolvedWeight || textStyle.fontWeight || '400'
  const isInter = textStyle.fontFamily?.startsWith('Inter') || !textStyle.fontFamily

  if (isInter) {
    switch (finalWeight) {
      case '500': textStyle.fontFamily = typography.fontFamily.interMedium; break
      case '600': textStyle.fontFamily = typography.fontFamily.interSemiBold; break
      case '700': textStyle.fontFamily = typography.fontFamily.interBold; break
      default: textStyle.fontFamily = typography.fontFamily.inter; break
    }
    delete textStyle.fontWeight // Remove raw fontWeight to avoid Android conflict
  }
  else if (resolvedWeight) {
    textStyle.fontWeight = resolvedWeight
  }

  return (
    <RNText style={[textStyle, style]} {...props}>
      {children}
    </RNText>
  )
}
