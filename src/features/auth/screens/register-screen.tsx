/* eslint-disable max-lines-per-function */
import { Link, useRouter } from 'expo-router'
import { CheckCircle2 } from 'lucide-react-native'
import React, { useMemo, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { CustomInput } from '@/components/ui/custom-input'
import { useToast } from '@/components/ui/toast/use-toast'
import { useRegisterMutation } from '@/hooks/mutations/use-register-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './register.styles'

import type { TextInput } from 'react-native'

function calculatePasswordScore(password: string): number {
  if (!password)
    return 0
  const hasLength = password.length >= 8 && password.length <= 16
  const hasUpper = /[A-Z]/.test(password)
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password)
  const hasDigit = /\d/.test(password)
  return [hasLength, hasUpper, hasSpecial, hasDigit].filter(Boolean).length
}

function PasswordStrengthIndicator({
  score,
  styles,
  colorModes,
}: {
  score: number
  styles: ReturnType<typeof createStyles>
  colorModes: ReturnType<typeof useTheme>['colorModes']
}) {
  return (
    <View style={styles.passwordStrengthContainer}>
      <View
        style={[
          styles.passwordStrengthBar,
          { backgroundColor: score >= 1 ? colorModes.background.errorSolid : colorModes.background.secondarySolid },
        ]}
      />
      <View
        style={[
          styles.passwordStrengthBar,
          { backgroundColor: score >= 3 ? colorModes.background.warningSolid : colorModes.background.secondarySolid },
        ]}
      />
      <View
        style={[
          styles.passwordStrengthBar,
          { backgroundColor: score === 4 ? colorModes.background.successSolid : colorModes.background.secondarySolid },
        ]}
      />
      <Text style={styles.passwordStrengthText}>
        {score === 4 ? 'Strong' : score >= 3 ? 'Medium' : 'Weak'}
      </Text>
    </View>
  )
}

function RegisterForm() {
  const router = useRouter()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const { colorModes } = theme

  const registerMutation = useRegisterMutation()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | undefined>()
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const [confirmPassword, setConfirmPassword] = useState('')

  const score = calculatePasswordScore(password)
  const isPasswordValid = score === 4
  const confirmPasswordError = confirmPassword.length > 0 && password !== confirmPassword ? 'Passwords do not match' : undefined

  const emailRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)
  const confirmPasswordRef = useRef<TextInput>(null)

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      toast.show({ message: 'Please fill in all fields', type: 'error' })
      return
    }
    if (emailError || passwordError || confirmPasswordError) {
      toast.show({ message: 'Please fix the errors in the form', type: 'error' })
      return
    }

    registerMutation.mutate(
      { email, password },
      {
        onSuccess: () => {
          toast.show({ message: 'Account created! Please verify your email.', type: 'success' })
          router.push({ pathname: '/otp', params: { email } })
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Registration failed'), type: 'error' })
        },
      },
    )
  }

  return (
    <View style={styles.form}>
      <View style={{ width: '100%' }}>
        <CustomInput
          ref={emailRef}
          label="Email"
          preset="email"
          leading={null}
          value={email}
          onChangeText={(text) => {
            setEmail(text)
          }}
          onValidationChange={setEmailError}
          error={emailError}
          placeholder="Enter your email"
          disabled={registerMutation.isPending}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
          blurOnSubmit={false}
        />

        <View style={{ marginTop: 16 }}>
          <CustomInput
            ref={passwordRef}
            label="Password"
            preset="password"
            leading={null}
            value={password}
            onChangeText={(text) => {
              setPassword(text)
            }}
            onValidationChange={setPasswordError}
            error={passwordError}
            placeholder="Enter your password"
            disabled={registerMutation.isPending}
            returnKeyType="next"
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            blurOnSubmit={false}
          />
          <PasswordStrengthIndicator score={score} styles={styles} colorModes={colorModes} />
        </View>

        <View style={{ marginTop: 16 }}>
          <CustomInput
            ref={confirmPasswordRef}
            label="Confirm Password"
            preset="password"
            leading={null}
            value={confirmPassword}
            onChangeText={(text) => {
              setConfirmPassword(text)
            }}
            placeholder="Confirm Password"
            error={confirmPasswordError}
            disabled={registerMutation.isPending}
            returnKeyType="done"
            onSubmitEditing={handleRegister}
          />
        </View>
      </View>

      <View style={{ marginTop: 32, width: '100%' }}>
        <Button
          title="Create Account"
          variant="primary"
          loading={registerMutation.isPending}
          disabled={!isPasswordValid || !!confirmPasswordError || !!emailError || !!passwordError || registerMutation.isPending}
          onPress={handleRegister}
          style={{ width: '100%' }}
        />
      </View>
    </View>
  )
}

export default function RegisterScreen() {
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])

  return (
    <BaseScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Create Your Account</Text>
          <Text style={styles.subheading}>Start speaking English confidently every day.</Text>
        </View>

        <RegisterForm />

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <View style={styles.dividerTextContainer}>
            <Text style={styles.dividerText}>OR</Text>
          </View>
          <View style={styles.dividerLine} />
        </View>

        <Pressable style={styles.googleButton}>
          <CheckCircle2 size={20} color="#4285F4" />
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Already have an account?
            {' '}
            <Link href="/login" asChild>
              <Text style={styles.loginLink}>Login</Text>
            </Link>
          </Text>
        </View>
      </View>
    </BaseScreen>
  )
}
