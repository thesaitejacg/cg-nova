/* eslint-disable max-lines-per-function */
import { Link, useRouter } from 'expo-router'
import React, { useRef, useState } from 'react'
import { Text, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { CustomInput } from '@/components/ui/custom-input'
import { useToast } from '@/components/ui/toast/use-toast'
import { useLoginMutation } from '@/hooks/mutations/use-login-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './login.styles'

import type { TextInput } from 'react-native'

function LoginForm() {
  const router = useRouter()
  const loginMutation = useLoginMutation()
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | undefined>()
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const theme = useTheme()
  const styles = createStyles(theme)
  const toast = useToast()

  const emailRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)

  const handleLogin = async () => {
    if (!email || !password) {
      toast.show({ message: 'Please fill in all fields', type: 'error' })
      return
    }
    if (emailError || passwordError) {
      toast.show({ message: 'Please fix the errors in the form', type: 'error' })
      return
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: () => {
          toast.show({ message: 'Welcome back!', type: 'success' })
          router.replace('/(app)/(tabs)/home')
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Invalid email or password.'), type: 'error' })
        },
      },
    )
  }

  return (
    <View style={styles.form}>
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
        disabled={loginMutation.isPending}
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        blurOnSubmit={false}
      />

      <View style={{ width: '100%' }}>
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
          disabled={loginMutation.isPending}
          returnKeyType="done"
          onSubmitEditing={handleLogin}
        />
        <View style={styles.passwordLabelRow}>
          <Link href={'/forgot-password' as never} asChild>
            <Text style={styles.forgotPasswordLink}>Forgot password?</Text>
          </Link>
        </View>
      </View>

      <View style={{ width: '100%', marginTop: 8 }}>
        <Button
          title="Login"
          variant="primary"
          loading={loginMutation.isPending}
          disabled={!!emailError || !!passwordError || !email || !password || loginMutation.isPending}
          onPress={handleLogin}
          style={{ width: '100%' }}
        />
      </View>
    </View>
  )
}

export default function LoginScreen() {
  const theme = useTheme()
  const styles = createStyles(theme)

  return (
    <BaseScreen scrollable>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.heading}>Welcome Back 👋</Text>
          <Text style={styles.subheading}>Continue your English learning journey.</Text>
        </View>

        <LoginForm />

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Don't have an account?
            {' '}
            <Link href={'/register' as never} asChild>
              <Text style={styles.registerLink}>Register now</Text>
            </Link>
          </Text>
        </View>
      </View>
    </BaseScreen>
  )
}
