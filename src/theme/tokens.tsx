import * as SystemUI from 'expo-system-ui'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Appearance, useColorScheme } from 'react-native'

import { colorModes } from './color-modes'
import { container } from './container'
import { effects } from './effects'
import { radius } from './radius'
import { spacing } from './spacing'
import { typography } from './typography'
import { widths as width } from './width'

export type ThemePreference = 'dark' | 'light' | 'system'

export type ThemeColors = typeof colorModes.light | typeof colorModes.dark
export type ThemeSpacing = typeof spacing
export type ThemeTypography = typeof typography
export type ThemeRadius = typeof radius
type ThemeContainer = typeof container
type ThemeWidths = typeof width
type ThemeEffects = typeof effects

interface ThemeContextValue {
  isDark: boolean
  preference: ThemePreference
  setTheme: (pref: ThemePreference) => void
  colorModes: ThemeColors
  spacing: ThemeSpacing
  typography: ThemeTypography
  radius: ThemeRadius
  container: ThemeContainer
  width: ThemeWidths
  effects: ThemeEffects
}

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  preference: 'system',
  setTheme: () => undefined,
  colorModes: colorModes.light,
  spacing,
  typography,
  radius,
  container,
  width,
  effects,
})

interface ThemeProviderProps {
  children: React.ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemScheme = useColorScheme()
  const [preference, setPreference] = useState<ThemePreference>('system')

  const isDark = useMemo(() => {
    if (preference === 'dark')
      return true
    if (preference === 'light')
      return false
    return systemScheme === 'dark'
  }, [preference, systemScheme])

  useEffect(() => {
    const bg = isDark ? colorModes.dark.background.primary : colorModes.light.background.primary
    SystemUI.setBackgroundColorAsync(bg).catch(() => {})

    Appearance.setColorScheme(
      preference === 'system' ? 'unspecified' : (isDark ? 'dark' : 'light'),
    )
  }, [isDark, preference])

  const setTheme = useCallback((pref: ThemePreference) => {
    setPreference(pref)
  }, [])

  const value = useMemo(
    () => ({
      isDark,
      preference,
      setTheme,
      colorModes: isDark ? colorModes.dark : colorModes.light,
      spacing,
      typography,
      radius,
      container,
      width,
      effects,
    }),
    [isDark, preference, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
