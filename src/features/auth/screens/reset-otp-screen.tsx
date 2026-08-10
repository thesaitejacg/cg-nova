import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useMemo, useState } from 'react'
import { Text, View } from 'react-native'

import { BaseScreen } from '@/components/ui/base-screen'
import { Button } from '@/components/ui/button'
import { CustomInput } from '@/components/ui/custom-input'
import { useToast } from '@/components/ui/toast/use-toast'
import { useVerifyResetOtpMutation } from '@/hooks/mutations/use-verify-reset-otp-mutation'
import { useTheme } from '@/theme/tokens'
import { parseApiErrorBody } from '@/utils/service-utils'

import { createStyles } from './login.styles'

export default function ResetOtpScreen() {
  const router = useRouter()
  const theme = useTheme()
  const styles = useMemo(() => createStyles(theme), [theme])
  const toast = useToast()

  const { email } = useLocalSearchParams<{ email: string }>()
  const verifyMutation = useVerifyResetOtpMutation()

  const [otp, setOtp] = useState('')

  const handleVerify = () => {
    if (otp.length !== 6) {
      toast.show({ message: 'Please enter a 6-digit OTP', type: 'error' })
      return
    }

    verifyMutation.mutate(
      { email: email || '', otp },
      {
        onSuccess: (data) => {
          toast.show({ message: 'OTP verified!', type: 'success' })
          router.push({ pathname: '/create-new-password', params: { reset_token: data.data.reset_token } })
        },
        onError: (err) => {
          toast.show({ message: parseApiErrorBody(err, 'Verification failed'), type: 'error' })
        },
      },
    )
  }

  return (
    <BaseScreen>
      <View style={styles.header}>
        <Text style={styles.title}>Enter OTP</Text>
        <Text style={styles.subtitle}>
          We sent a verification code to
          {email}
        </Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Verification Code"
          preset="text"
          leading={null}
          value={otp}
          onChangeText={(text) => {
            const numericVal = text.replace(/\D/g, '')
            setOtp(numericVal.slice(0, 6))
          }}
          placeholder="Enter 6-digit code"
          disabled={verifyMutation.isPending}
          keyboardType="number-pad"
          returnKeyType="done"
          onSubmitEditing={handleVerify}
        />

        <View style={{ width: '100%', marginTop: 24 }}>
          <Button
            title="Verify Code"
            variant="primary"
            loading={verifyMutation.isPending}
            disabled={otp.length !== 6 || verifyMutation.isPending}
            onPress={handleVerify}
            style={{ width: '100%' }}
          />
        </View>
        <View style={{ width: '100%', marginTop: 8 }}>
          <Button
            title="Cancel"
            variant="tertiary"
            onPress={() => router.back()}
            style={{ width: '100%' }}
          />
        </View>
      </View>
    </BaseScreen>
  )
}
