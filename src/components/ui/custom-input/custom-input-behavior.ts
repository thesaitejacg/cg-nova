import { useCallback, useEffect, useRef, useState } from 'react'

import { sanitizeInputValue, validateInputValue } from './custom-input-rules'

import type { InputPreset, PhoneCountryCodeAdapter, ValidationTrigger, ValidationType } from './custom-input-types'
import type { TextInputProps } from 'react-native'

interface InputBehaviorOptions {
  value: string
  preset: InputPreset
  sanitize: boolean
  validationType?: ValidationType
  validateOn: ValidationTrigger
  validate?: (value: string) => string | undefined
  transform?: (value: string) => string
  minLength?: number
  maxLength?: number
  onChangeText?: (value: string) => void
  onValidationChange?: (error?: string) => void
  onFocus?: TextInputProps['onFocus']
  onBlur?: TextInputProps['onBlur']
  onKeyPress?: TextInputProps['onKeyPress']
  phoneCountryCodeAdapter?: PhoneCountryCodeAdapter
  validationRequest?: unknown
}

function getPresetValidationType(preset: InputPreset): ValidationType {
  return preset === 'email' || preset === 'phone' || preset === 'password' ? preset : 'none'
}

function limitPhoneDigits(value: string, maxDigits?: number) {
  if (maxDigits === undefined)
    return value
  let digits = 0
  return value.split('').filter((character) => {
    if (!/\d/.test(character))
      return true
    if (digits >= maxDigits)
      return false
    digits += 1
    return true
  }).join('')
}

export function useInputBehavior(options: InputBehaviorOptions) {
  const { value, preset, sanitize, validationType, validateOn, validationRequest, validate, transform, minLength, maxLength, onChangeText, onValidationChange, onFocus, onBlur, onKeyPress, phoneCountryCodeAdapter } = options
  const [focused, setFocused] = useState(false)
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [localError, setLocalError] = useState<string>()
  const [overflowError, setOverflowError] = useState<string>()
  const overflowTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const resolvedValidationType = validationType ?? getPresetValidationType(preset)
  const resolvedMinLength = preset === 'phone' ? phoneCountryCodeAdapter?.minDigits ?? minLength : minLength
  const resolvedMaxLength = preset === 'phone' ? phoneCountryCodeAdapter?.maxDigits ?? maxLength : maxLength
  const runValidation = useCallback((nextValue: string) => {
    const nextError = validate?.(nextValue) ?? validateInputValue(nextValue, resolvedValidationType, resolvedMinLength, resolvedMaxLength)
    setLocalError(nextError)
    onValidationChange?.(nextError)
  }, [onValidationChange, resolvedMaxLength, resolvedMinLength, resolvedValidationType, validate])
  const showOverflowError = useCallback(() => {
    if (resolvedMaxLength === undefined)
      return
    setOverflowError(`Maximum ${resolvedMaxLength} ${preset === 'phone' ? 'digits' : 'characters'} allowed`)
    if (overflowTimerRef.current)
      clearTimeout(overflowTimerRef.current)
    overflowTimerRef.current = setTimeout(setOverflowError, 1400, undefined)
  }, [preset, resolvedMaxLength])
  const handleChangeText = useCallback((nextValue: string) => {
    const next = transform ? transform(nextValue) : sanitize ? sanitizeInputValue(nextValue, resolvedValidationType) : nextValue
    const limited = preset === 'phone' ? limitPhoneDigits(next, resolvedMaxLength) : maxLength === undefined ? next : next.slice(0, maxLength)
    const length = preset === 'phone' ? next.replace(/\D/g, '').length : next.length
    if (resolvedMaxLength !== undefined && length > resolvedMaxLength)
      showOverflowError()
    onChangeText?.(limited)
    if (validateOn === 'change')
      runValidation(limited)
  }, [maxLength, onChangeText, preset, resolvedMaxLength, resolvedValidationType, runValidation, sanitize, showOverflowError, transform, validateOn])
  const handleFocus = useCallback((event: Parameters<NonNullable<TextInputProps['onFocus']>>[0]) => {
    setFocused(true)
    onFocus?.(event)
  }, [onFocus])
  const handleBlur = useCallback((event: Parameters<NonNullable<TextInputProps['onBlur']>>[0]) => {
    setFocused(false)
    if (validateOn === 'blur')
      runValidation(value)
    onBlur?.(event)
  }, [onBlur, runValidation, validateOn, value])
  const handleKeyPress = useCallback((event: Parameters<NonNullable<TextInputProps['onKeyPress']>>[0]) => {
    const safeValue = value ?? ''
    const valueLength = preset === 'phone' ? safeValue.replace(/\D/g, '').length : safeValue.length
    if (resolvedMaxLength !== undefined && valueLength >= resolvedMaxLength && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.nativeEvent.key))
      showOverflowError()
    onKeyPress?.(event)
  }, [onKeyPress, preset, resolvedMaxLength, showOverflowError, value])
  useEffect(() => {
    if (validateOn !== 'manual' || validationRequest === undefined)
      return undefined
    const timer = setTimeout(runValidation, 0, value)
    return () => clearTimeout(timer)
  }, [runValidation, validateOn, validationRequest, value])
  useEffect(() => () => {
    if (overflowTimerRef.current)
      clearTimeout(overflowTimerRef.current)
  }, [])
  return { focused, passwordVisible, localError, overflowError, resolvedMaxLength, handleChangeText, handleFocus, handleBlur, handleKeyPress, setPasswordVisible }
}
