import type { CustomInputColors, InputSize } from './custom-input-types'
import type { ThemeColors } from '@/theme/tokens'

export interface InputMetrics {
  fontSize: number
  lineHeight: number
  iconSize: number
  paddingVertical: number
  minHeight: number
}

export const DEFAULT_COLORS: CustomInputColors = {
  background: '#FFFFFF',
  backgroundDisabled: '#F5F5F5',
  border: '#D4D4D4',
  borderFocused: '#5374FF',
  borderError: '#EF4444',
  text: '#171717',
  textSecondary: '#404040',
  textPlaceholder: '#737373',
  textHint: '#525252',
  textError: '#DC2626',
  textRequired: '#354BF6',
  icon: '#737373',
}

export function getThemeInputColors(colorModes: ThemeColors): CustomInputColors {
  return {
    background: colorModes.background.primary,
    backgroundDisabled: colorModes.background.secondary,
    border: colorModes.border.primary,
    borderFocused: colorModes.border.brand,
    borderError: colorModes.border.error,
    text: colorModes.text.primary,
    textSecondary: colorModes.text.secondary,
    textPlaceholder: colorModes.text.placeholder,
    textHint: colorModes.text.quaternary,
    textError: colorModes.text.errorPrimary,
    textRequired: colorModes.text.brandTertiary,
    icon: colorModes.foreground.tertiary,
  }
}

export const SIZE_STYLES: Record<InputSize, InputMetrics> = {
  sm: { fontSize: 14, lineHeight: 20, iconSize: 16, paddingVertical: 8, minHeight: 40 },
  md: { fontSize: 16, lineHeight: 24, iconSize: 20, paddingVertical: 10, minHeight: 48 },
  lg: { fontSize: 18, lineHeight: 28, iconSize: 20, paddingVertical: 12, minHeight: 56 },
}
