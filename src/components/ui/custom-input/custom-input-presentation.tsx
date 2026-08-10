/* eslint-disable react-refresh/only-export-components */
import { Eye, EyeOff, HelpCircle, Lock, Mail, Phone } from 'lucide-react-native'
import React from 'react'
import { Platform, Pressable, Text, TextInput, View } from 'react-native'

import type { InputMetrics } from './custom-input-constants'
import type { CustomInputColors, InputPreset, InputSize, InputVariant, NativeInputProps, PhoneCountryCodeAdapter } from './custom-input-types'
import type { ReactNode } from 'react'
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native'

export function InputLabel({ label, required, helpIcon, isError, colors, labelStyle }: { label?: string, required: boolean, helpIcon: boolean, isError: boolean, colors: CustomInputColors, labelStyle?: StyleProp<TextStyle> }) {
  if (!label)
    return null
  return (
    <View style={{ alignItems: 'center', flexDirection: 'row', gap: 2 }}>
      <Text style={[{ color: colors.textSecondary, fontSize: 14, fontWeight: '500', lineHeight: 20 }, labelStyle]}>{label}</Text>
      {required && <Text style={{ color: isError ? colors.textError : colors.textRequired, fontSize: 14, fontWeight: '600', lineHeight: 20 }}>*</Text>}
      {helpIcon && <HelpCircle color={colors.icon} size={16} />}
    </View>
  )
}

export function InputHint({ text, isError, showCharacterCount, value, maxLength, isPhone, colors, hintStyle, errorStyle }: { text?: string, isError: boolean, showCharacterCount: boolean, value: string, maxLength?: number, isPhone: boolean, colors: CustomInputColors, hintStyle?: StyleProp<TextStyle>, errorStyle?: StyleProp<TextStyle> }) {
  if (!text && !(showCharacterCount && maxLength !== undefined))
    return null
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
      <Text selectable style={[{ color: isError ? colors.textError : colors.textHint, flex: 1, fontSize: 12, lineHeight: 18 }, isError ? errorStyle : hintStyle]}>{text}</Text>
      {showCharacterCount && maxLength !== undefined && (
        <Text selectable style={{ color: colors.textHint, fontSize: 12, fontVariant: ['tabular-nums'], lineHeight: 18 }}>
          {isPhone ? value.replace(/\D/g, '').length : value.length}
          /
          {maxLength}
        </Text>
      )}
    </View>
  )
}

function pressableSlot(content: ReactNode, onPress: (() => void) | undefined, disabled: boolean) {
  return content && onPress ? <Pressable accessibilityRole="button" disabled={disabled} hitSlop={8} onPress={onPress}>{content}</Pressable> : content
}

export function InputField({ children, style, fieldStyle, fieldHeight, isTextarea, leading, countryCode, trailing, onLeadingPress, onTrailingPress, onPress, disabled }: { children: ReactNode, style: ViewStyle, fieldStyle?: StyleProp<ViewStyle>, fieldHeight?: number, isTextarea: boolean, leading: ReactNode, countryCode: ReactNode, trailing: ReactNode, onLeadingPress?: () => void, onTrailingPress?: () => void, onPress?: () => void, disabled: boolean }) {
  const content = (
    <>
      {!isTextarea && pressableSlot(leading, onLeadingPress, disabled)}
      {!isTextarea && countryCode}
      {children}
      {!isTextarea && pressableSlot(trailing, onTrailingPress, disabled)}
    </>
  )
  const resolvedStyle = [style, isTextarea ? { height: fieldHeight, paddingVertical: 8 } : undefined, fieldStyle]
  return onPress ? <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={resolvedStyle}>{content}</Pressable> : <View style={resolvedStyle}>{content}</View>
}

function keyboardProps(preset: InputPreset, passwordVisible: boolean) {
  if (preset === 'password') {
    return {
      autoCapitalize: 'none' as const,
      autoCorrect: false,
      secureTextEntry: !passwordVisible,
      autoComplete: 'password' as const,
      textContentType: 'password' as const,
    }
  }
  if (preset === 'email') {
    return {
      autoCapitalize: 'none' as const,
      autoCorrect: false,
      autoComplete: 'email' as const,
      keyboardType: 'email-address' as const,
      textContentType: 'username' as const,
    }
  }
  return preset === 'phone' ? { autoComplete: 'tel' as const, keyboardType: 'phone-pad' as const } : {}
}

export function InputContent({ preset, value, label, passwordVisible, maxLength, disabled, readOnly, isTextarea, metrics, colors, inputStyle, nativeProps, inputRef, onChangeText, onFocus, onBlur, onKeyPress, onSubmitEditing }: { preset: InputPreset, value: string, label?: string, passwordVisible: boolean, maxLength?: number, disabled: boolean, readOnly: boolean, isTextarea: boolean, metrics: InputMetrics, colors: CustomInputColors, inputStyle?: StyleProp<TextStyle>, nativeProps: NativeInputProps, inputRef: React.Ref<TextInput>, onChangeText: (value: string) => void, onFocus: NonNullable<TextInputProps['onFocus']>, onBlur: NonNullable<TextInputProps['onBlur']>, onKeyPress: NonNullable<TextInputProps['onKeyPress']>, onSubmitEditing?: TextInputProps['onSubmitEditing'] }) {
  return <TextInput {...nativeProps} {...keyboardProps(preset, passwordVisible)} accessibilityLabel={nativeProps.accessibilityLabel ?? label} editable={!disabled && !readOnly} maxLength={maxLength} multiline={isTextarea} onBlur={onBlur} onChangeText={onChangeText} onFocus={onFocus} onKeyPress={onKeyPress} onPressIn={readOnly ? undefined : nativeProps.onPressIn} onSubmitEditing={onSubmitEditing} placeholderTextColor={colors.textPlaceholder} pointerEvents={readOnly ? 'none' : 'auto'} ref={inputRef} style={[{ color: colors.text, flex: 1, fontSize: metrics.fontSize, lineHeight: Platform.OS === 'ios' && !isTextarea ? undefined : metrics.lineHeight, padding: 0, textAlignVertical: isTextarea ? 'top' : 'center' }, inputStyle]} value={value} />
}

function leadingIcon(preset: InputPreset, size: number, color: string) {
  if (preset === 'email')
    return <Mail color={color} size={size} />
  if (preset === 'phone')
    return <Phone color={color} size={size} />
  return preset === 'password' ? <Lock color={color} size={size} /> : null
}

function getCountryCode({ adapter, preset, disabled, colors, metrics }: { adapter?: PhoneCountryCodeAdapter, preset: InputPreset, disabled: boolean, colors: CustomInputColors, metrics: InputMetrics }) {
  if (preset !== 'phone' || !adapter)
    return null
  return <Pressable accessibilityLabel={adapter.label ?? `Country code ${adapter.code}`} accessibilityRole="button" disabled={disabled || !adapter.onPress} hitSlop={6} onPress={adapter.onPress}><Text style={{ color: colors.textSecondary, fontSize: metrics.fontSize }}>{adapter.code}</Text></Pressable>
}

function getTrailing({ trailing, preset, passwordVisible, colors, size }: { trailing?: ReactNode, preset: InputPreset, passwordVisible: boolean, colors: CustomInputColors, size: number }) {
  if (trailing)
    return trailing
  if (preset !== 'password')
    return null
  return passwordVisible ? <Eye color={colors.icon} size={size} /> : <EyeOff color={colors.icon} size={size} />
}

export function getInputViewModel({ error, overflowError, localError, hint, preset, leading, adapter, trailing, passwordVisible, metrics, colors, variant, size, onTrailingPress, setPasswordVisible, disabled }: { error?: string, overflowError?: string, localError?: string, hint?: string, preset: InputPreset, leading?: ReactNode, adapter?: PhoneCountryCodeAdapter, trailing?: ReactNode, passwordVisible: boolean, metrics: InputMetrics, colors: CustomInputColors, variant: InputVariant, size: InputSize, onTrailingPress?: () => void, setPasswordVisible: React.Dispatch<React.SetStateAction<boolean>>, disabled: boolean }) {
  const resolvedError = error ?? overflowError ?? localError
  const countryCode = getCountryCode({ adapter, colors, disabled, metrics, preset })
  const trailingContent = getTrailing({ colors, passwordVisible, preset, size: metrics.iconSize, trailing })
  return { countryCode, fieldHeight: variant === 'textarea' ? ({ sm: 110, md: 128, lg: 146 }[size]) : undefined, hintText: resolvedError ?? hint, isError: Boolean(resolvedError), isTextarea: variant === 'textarea', leading: leading ?? leadingIcon(preset, metrics.iconSize, colors.icon), trailing: trailingContent, trailingHandler: onTrailingPress ?? (preset === 'password' ? () => setPasswordVisible(current => !current) : undefined) }
}

export function getFieldStyle({ isTextarea, disabled, focused, isError, metrics, colors }: { isTextarea: boolean, disabled: boolean, focused: boolean, isError: boolean, metrics: InputMetrics, colors: CustomInputColors }): ViewStyle {
  const borderColor = focused ? isError ? colors.borderError : colors.borderFocused : isError ? colors.borderError : colors.border
  return { alignItems: isTextarea ? 'stretch' : 'center', backgroundColor: disabled ? colors.backgroundDisabled : colors.background, borderColor, borderRadius: 8, borderWidth: focused ? 2 : 1, boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)', flexDirection: 'row', gap: 8, minHeight: metrics.minHeight, opacity: disabled ? 0.5 : 1, paddingHorizontal: focused ? 11 : 12, paddingVertical: focused ? metrics.paddingVertical - 1 : metrics.paddingVertical }
}
