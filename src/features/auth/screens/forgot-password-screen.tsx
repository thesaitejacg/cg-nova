import { useRouter as useExpoRouter } from 'expo-router'
import React, { useMemo, useState } from 'react'
import { Text, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { CustomInput } from '@/components/ui/custom-input'
import { useToast } from '@/components/ui/toast/use-toast'
import { useForgotPasswordMutation } from '@/hooks/mutations/use-forgot-password-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './login.styles' // reusing login styles for simplicity

export default function ForgotPasswordScreen() {
  const router = useExpoRouter()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const toast = useToast()

  const forgotMutation = useForgotPasswordMutation()

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | undefined>()

  const handleSendInstructions = () => {
    if (!email) {
      toast.show({ message: 'Please enter your email', type: 'error' })
      return
    }
    if (emailError) {
      toast.show({ message: 'Please fix the errors in the form', type: 'error' })
      return
    }

    forgotMutation.mutate(
      { email },
      {
        onSuccess: () => {
          toast.show({ message: 'OTP sent to your email', type: 'success' })
          router.push({ pathname: '/reset-otp', params: { email } })
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Failed to send OTP'), type: 'error' })
        },
      },
    )
  }

  return (
    <BaseScreen>
      <View style={styles.header}>
        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>Enter your email to receive a reset code.</Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Email"
          preset="email"
          leading={null}
          value={email}
          onChangeText={setEmail}
          onValidationChange={setEmailError}
          error={emailError}
          placeholder="Enter your email"
          disabled={forgotMutation.isPending}
          returnKeyType="done"
          onSubmitEditing={handleSendInstructions}
        />

        <View style={{ width: '100%', marginTop: 24 }}>
          <Button
            title="Send OTP"
            variant="primary"
            loading={forgotMutation.isPending}
            disabled={!!emailError || !email || forgotMutation.isPending}
            onPress={handleSendInstructions}
            style={{ width: '100%' }}
          />
        </View>
        <View style={{ width: '100%', marginTop: 8 }}>
          <Button
            title="Back to Login"
            variant="tertiary"
            onPress={() => router.back()}
            style={{ width: '100%' }}
          />
        </View>
      </View>
    </BaseScreen>
  )
}
