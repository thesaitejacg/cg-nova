import type { ReactNode } from 'react'
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native'

/** Built-in behavior presets. */
export type InputPreset = 'text' | 'email' | 'phone' | 'password'
/** Controls whether the component renders a single-line input or textarea. */
export type InputVariant = 'input' | 'textarea'
/** Supported visual sizes. */
export type InputSize = 'sm' | 'md' | 'lg'
/** Built-in sanitization and validation rules. */
export type ValidationType = 'none' | 'email' | 'phone' | 'alpha' | 'alpha-special' | 'numeric' | 'alphanumeric' | 'alphanumeric-special' | 'password'
/** Determines when built-in or custom validation runs. */
export type ValidationTrigger = 'change' | 'blur' | 'manual'

export interface CustomInputColors {
  background: string
  backgroundDisabled: string
  border: string
  borderFocused: string
  borderError: string
  text: string
  textSecondary: string
  textPlaceholder: string
  textHint: string
  textError: string
  textRequired: string
  icon: string
}

/** Adapter for a consuming app's country picker and numbering plan. */
export interface PhoneCountryCodeAdapter {
  code: string
  label?: string
  onPress?: () => void
  /** Minimum number of phone digits accepted for this country. */
  minDigits?: number
  /** Maximum number of phone digits accepted for this country. */
  maxDigits?: number
}

/** Props for the controlled CustomInput component. */
export interface CustomInputProps extends Omit<TextInputProps, 'editable' | 'multiline' | 'onBlur' | 'onChangeText' | 'onFocus' | 'onSubmitEditing' | 'secureTextEntry' | 'style' | 'value'> {
  value?: string
  preset?: InputPreset
  variant?: InputVariant
  size?: InputSize
  label?: string
  required?: boolean
  hint?: string
  error?: string
  disabled?: boolean
  readOnly?: boolean
  onPress?: () => void
  sanitize?: boolean
  validationType?: ValidationType
  validateOn?: ValidationTrigger
  validationRequest?: unknown
  validate?: (value: string) => string | undefined
  transform?: (value: string) => string
  minLength?: number
  maxLength?: number
  showCharacterCount?: boolean
  onChangeText?: (value: string) => void
  onValidationChange?: (error?: string) => void
  phoneCountryCodeAdapter?: PhoneCountryCodeAdapter
  leading?: ReactNode
  trailing?: ReactNode
  onLeadingPress?: () => void
  onTrailingPress?: () => void
  helpIcon?: boolean
  containerStyle?: StyleProp<ViewStyle>
  fieldStyle?: StyleProp<ViewStyle>
  inputStyle?: StyleProp<TextStyle>
  labelStyle?: StyleProp<TextStyle>
  hintStyle?: StyleProp<TextStyle>
  errorStyle?: StyleProp<TextStyle>
  colors?: Partial<CustomInputColors>
  onFocus?: TextInputProps['onFocus']
  onBlur?: TextInputProps['onBlur']
  onSubmitEditing?: TextInputProps['onSubmitEditing']
}

export type NativeInputProps = Omit<TextInputProps, 'editable' | 'multiline' | 'onBlur' | 'onChangeText' | 'onFocus' | 'onSubmitEditing' | 'secureTextEntry' | 'style' | 'value'>
