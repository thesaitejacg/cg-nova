/* eslint-disable react-refresh/only-export-components, ts/no-use-before-define */
import React, { createContext, useContext, useMemo, useRef, useState } from 'react'
import { Animated, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '@/theme/tokens'

import type { ReactNode } from 'react'

type ToastType = 'success' | 'error' | 'info'

interface ToastOptions {
  message: string
  type?: ToastType
  duration?: number
}

interface ToastContextType {
  show: (options: ToastOptions) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { colorModes, typography, spacing, radius } = useTheme()
  const insets = useSafeAreaInsets()

  const [toast, setToast] = useState<{ message: string, type: ToastType } | null>(null)
  const translateY = useRef(new Animated.Value(-100)).current
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = ({ message, type = 'info', duration = 3000 }: ToastOptions) => {
    if (timeoutRef.current)
      clearTimeout(timeoutRef.current)

    setToast({ message, type })

    Animated.timing(translateY, {
      toValue: insets.top + spacing.md,
      duration: 300,
      useNativeDriver: true,
    }).start()

    timeoutRef.current = setTimeout(() => {
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setToast(null)
      })
    }, duration)
  }

  const backgroundColor = useMemo(() => {
    if (toast?.type === 'success')
      return colorModes.background.successSolid
    if (toast?.type === 'error')
      return colorModes.background.errorSolid
    return colorModes.background.brandSolid
  }, [toast?.type, colorModes])

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast && (
        <Animated.View
          style={[
            styles.toastContainer,
            {
              backgroundColor,
              transform: [{ translateY }],
              borderRadius: radius.md,
            },
          ]}
        >
          <Text style={[styles.toastText, { color: colorModes.text.primary, fontFamily: typography.fontFamily.inter, fontSize: typography.fontSize.sm }]}>
            {toast.message}
          </Text>
        </Animated.View>
      )}
    </ToastContext.Provider>
  )
}

const styles = StyleSheet.create({
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  toastText: {
    textAlign: 'center',
  },
})
