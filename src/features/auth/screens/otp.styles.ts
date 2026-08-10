/* eslint-disable max-lines-per-function */
import { StyleSheet } from 'react-native'

import type { useTheme } from '@/theme/tokens'

export function createStyles({ colorModes, spacing, typography, radius }: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: {
      flex: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing['4xl'],
      alignItems: 'center',
    },
    header: {
      alignItems: 'center',
      marginBottom: spacing['4xl'],
      gap: spacing.xs,
    },
    heading: {
      fontSize: typography.fontSize['display-sm'],
      fontWeight: typography.fontWeight.bold as never,
      color: colorModes.text.primary,
      textAlign: 'center',
    },
    subheading: {
      fontSize: typography.fontSize.md,
      color: colorModes.text.secondary,
      textAlign: 'center',
      paddingHorizontal: spacing.md,
    },
    form: {
      width: '100%',
      alignItems: 'center',
    },
    otpContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.sm,
      marginBottom: spacing.xl,
    },
    otpInputWrapper: {
      width: 48,
      height: 48,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colorModes.border.primary,
      backgroundColor: colorModes.background.secondary,
      justifyContent: 'center',
      alignItems: 'center',
    },
    otpInputWrapperFocused: {
      borderColor: colorModes.border.brand,
      backgroundColor: colorModes.background.primary,
      shadowColor: colorModes.border.brand,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
      elevation: 2,
    },
    otpInputText: {
      fontSize: typography.fontSize.xl,
      fontWeight: typography.fontWeight.bold as never,
      color: colorModes.text.primary,
      textAlign: 'center',
    },
    hiddenInput: {
      position: 'absolute',
      width: 1,
      height: 1,
      opacity: 0,
    },
    timerResendContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      paddingHorizontal: spacing.sm,
      marginBottom: spacing['4xl'],
    },
    timerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    timerText: {
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold as never,
      fontFamily: typography.fontFamily.inter,
      color: colorModes.text.secondary,
    },
    resendButtonText: {
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold as never,
      fontFamily: typography.fontFamily.inter,
      color: colorModes.text.brandPrimary,
    },
    resendButtonTextDisabled: {
      color: colorModes.text.tertiary,
    },
    footer: {
      marginTop: spacing.xl,
      alignItems: 'center',
    },
    footerText: {
      fontSize: typography.fontSize.sm,
      color: colorModes.text.tertiary,
    },
    errorText: {
      fontSize: typography.fontSize.sm,
      color: colorModes.text.errorPrimary,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
  })
}
