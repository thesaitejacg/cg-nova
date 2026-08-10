import { useLocalSearchParams, useRouter } from 'expo-router'
/* eslint-disable max-lines-per-function */
import React, { useMemo, useRef, useState } from 'react'
import { Text, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { CustomInput } from '@/components/ui/custom-input'
import { useToast } from '@/components/ui/toast/use-toast'
import { useResetPasswordMutation } from '@/hooks/mutations/use-reset-password-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './login.styles'

import type { TextInput } from 'react-native'

export default function CreateNewPasswordScreen() {
  const router = useRouter()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const toast = useToast()

  const { reset_token } = useLocalSearchParams<{ reset_token: string }>()
  const resetMutation = useResetPasswordMutation()

  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const [confirmPassword, setConfirmPassword] = useState('')

  const confirmPasswordRef = useRef<TextInput>(null)

  const isPasswordValid = password.length >= 8 // Simplification, could use calculatePasswordScore
  const confirmPasswordError = confirmPassword.length > 0 && password !== confirmPassword ? 'Passwords do not match' : undefined

  const handleReset = () => {
    if (!password || !confirmPassword) {
      toast.show({ message: 'Please fill in all fields', type: 'error' })
      return
    }
    if (passwordError || confirmPasswordError) {
      toast.show({ message: 'Please fix the errors in the form', type: 'error' })
      return
    }

    resetMutation.mutate(
      { reset_token: reset_token || '', new_password: password },
      {
        onSuccess: () => {
          toast.show({ message: 'Password reset successfully! You can now log in.', type: 'success' })
          router.dismissAll()
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Failed to reset password'), type: 'error' })
        },
      },
    )
  }

  return (
    <BaseScreen>
      <View style={styles.header}>
        <Text style={styles.title}>Create New Password</Text>
        <Text style={styles.subtitle}>Enter your new password below.</Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="New Password"
          preset="password"
          leading={null}
          value={password}
          onChangeText={setPassword}
          onValidationChange={setPasswordError}
          error={passwordError}
          placeholder="Enter new password"
          disabled={resetMutation.isPending}
          returnKeyType="next"
          onSubmitEditing={() => confirmPasswordRef.current?.focus()}
          blurOnSubmit={false}
        />

        <View style={{ marginTop: 16 }}>
          <CustomInput
            ref={confirmPasswordRef}
            label="Confirm Password"
            preset="password"
            leading={null}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm Password"
            error={confirmPasswordError}
            disabled={resetMutation.isPending}
            returnKeyType="done"
            onSubmitEditing={handleReset}
          />
        </View>

        <View style={{ width: '100%', marginTop: 24 }}>
          <Button
            title="Reset Password"
            variant="primary"
            loading={resetMutation.isPending}
            disabled={!isPasswordValid || !!passwordError || !!confirmPasswordError || resetMutation.isPending}
            onPress={handleReset}
            style={{ width: '100%' }}
          />
        </View>
      </View>
    </BaseScreen>
  )
}
