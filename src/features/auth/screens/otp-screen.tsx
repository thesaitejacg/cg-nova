/* eslint-disable max-lines-per-function */
import { Link, useLocalSearchParams, useRouter } from 'expo-router'
import { Clock } from 'lucide-react-native'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast/use-toast'
import { useResendOtpMutation } from '@/hooks/mutations/use-resend-otp-mutation'
import { useVerifyOtpMutation } from '@/hooks/mutations/use-verify-otp-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './otp.styles'

const OTP_LENGTH = 6
const RESEND_COOLDOWN = 30

function OTPInput({ otp, setOtp, styles }: {
  otp: string
  setOtp: (val: string) => void
  styles: ReturnType<typeof createStyles>
}) {
  const inputRef = useRef<TextInput>(null)

  const renderOtpBoxes = () => {
    const boxes = []
    for (let i = 0; i < OTP_LENGTH; i++) {
      const char = otp[i] || ''
      const isFocused = otp.length === i || (otp.length === OTP_LENGTH && i === OTP_LENGTH - 1)
      boxes.push(
        <View
          key={i}
          style={[
            styles.otpInputWrapper,
            isFocused && styles.otpInputWrapperFocused,
          ]}
        >
          <Text style={styles.otpInputText}>{char}</Text>
        </View>,
      )
    }
    return boxes
  }

  return (
    <Pressable
      style={styles.otpContainer}
      onPress={() => inputRef.current?.focus()}
    >
      {renderOtpBoxes()}

      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        value={otp}
        onChangeText={(text) => {
          const numericVal = text.replace(/\D/g, '')
          setOtp(numericVal.slice(0, OTP_LENGTH))
        }}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={OTP_LENGTH}
        autoFocus
      />
    </Pressable>
  )
}

function OTPForm() {
  const router = useRouter()
  const { email } = useLocalSearchParams<{ email: string }>()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const { colorModes } = theme

  const verifyMutation = useVerifyOtpMutation()
  const resendMutation = useResendOtpMutation()
  const toast = useToast()

  const [otp, setOtp] = useState('')
  const [timer, setTimer] = useState(RESEND_COOLDOWN)

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1)
      }, 1000)
    }
    return () => {
      if (interval)
        clearInterval(interval)
    }
  }, [timer])

  const handleResend = () => {
    if (timer > 0 || !email)
      return

    resendMutation.mutate(
      { email },
      {
        onSuccess: () => {
          setTimer(RESEND_COOLDOWN)
          toast.show({ message: 'A new code has been sent to your email', type: 'success' })
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Failed to resend code'), type: 'error' })
        },
      },
    )
  }

  const handleVerify = () => {
    if (otp.length !== OTP_LENGTH) {
      toast.show({ message: 'Please enter the complete 6-digit code.', type: 'error' })
      return
    }
    if (!email) {
      toast.show({ message: 'Email is missing from parameters.', type: 'error' })
      return
    }

    verifyMutation.mutate(
      { email, otp },
      {
        onSuccess: () => {
          toast.show({ message: 'Email verified successfully!', type: 'success' })
          router.replace('/(app)/(tabs)/home')
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Verification failed'), type: 'error' })
        },
      },
    )
  }

  return (
    <View style={styles.form}>
      <OTPInput otp={otp} setOtp={setOtp} styles={styles} />

      <View style={styles.timerResendContainer}>
        <View style={styles.timerContainer}>
          <Clock size={16} color={colorModes.foreground.tertiary} />
          <Text style={styles.timerText}>
            00:
            {timer.toString().padStart(2, '0')}
          </Text>
        </View>

        <Pressable onPress={handleResend} disabled={timer > 0 || resendMutation.isPending}>
          <Text
            style={[
              styles.resendButtonText,
              (timer > 0 || resendMutation.isPending) && styles.resendButtonTextDisabled,
            ]}
          >
            {resendMutation.isPending ? 'Sending...' : 'Resend Code'}
          </Text>
        </Pressable>
      </View>

      <Button
        title="Verify"
        variant="primary"
        loading={verifyMutation.isPending}
        disabled={otp.length !== OTP_LENGTH}
        onPress={handleVerify}
        style={{ width: '100%' }}
      />
    </View>
  )
}

export default function OTPScreen() {
  const { _email } = useLocalSearchParams<{ _email?: string }>()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])

  return (
    <BaseScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Verify Your Email</Text>
          <Text style={styles.subheading}>
            We've sent a 6-digit verification code to your registered email address.
          </Text>
        </View>

        <OTPForm />

        <View style={styles.footer}>
          <Link href="/login" asChild>
            <Text style={styles.footerText}>Back to Login</Text>
          </Link>
        </View>
      </View>
    </BaseScreen>
  )
}
