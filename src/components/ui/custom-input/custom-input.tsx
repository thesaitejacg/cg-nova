import { forwardRef, useMemo } from 'react'
import { View } from 'react-native'

import { useTheme } from '@/theme/tokens'

import { useInputBehavior } from './custom-input-behavior'
import { getThemeInputColors, SIZE_STYLES } from './custom-input-constants'
import { getFieldStyle, getInputViewModel, InputContent, InputField, InputHint, InputLabel } from './custom-input-presentation'

import type { CustomInputProps, InputPreset, InputSize, InputVariant, ValidationTrigger } from './custom-input-types'
import type { TextInput } from 'react-native'

export type { CustomInputColors, CustomInputProps, InputSize } from './custom-input-types'

type ResolvedInputProps = Omit<CustomInputProps, 'disabled' | 'helpIcon' | 'preset' | 'required' | 'sanitize' | 'showCharacterCount' | 'size' | 'validateOn' | 'value' | 'variant'> & { disabled: boolean, helpIcon: boolean, preset: InputPreset, required: boolean, sanitize: boolean, showCharacterCount: boolean, size: InputSize, validateOn: ValidationTrigger, value: string, variant: InputVariant }

const DEFAULT_INPUT_PROPS = { disabled: false, helpIcon: false, preset: 'text' as InputPreset, required: false, sanitize: true, showCharacterCount: false, size: 'md' as InputSize, validateOn: 'blur' as ValidationTrigger, value: '', variant: 'input' as InputVariant }

function resolveInputProps(props: CustomInputProps): ResolvedInputProps {
  return { ...DEFAULT_INPUT_PROPS, ...props } as ResolvedInputProps
}

/**
 * Controlled input and textarea for React Native iOS and Android apps.
 *
 * Requires `react-native` and `lucide-react-native`. The separate
 * `DateTimeField` component also requires `@expo/ui`.
 */
// eslint-disable-next-line react/no-forward-ref -- preserves the public TextInput ref API for React 18 consumers.
export const CustomInput = forwardRef<TextInput, CustomInputProps>((props, ref) => {
  const { value, preset, variant, size, label, required, hint, error, disabled, readOnly = false, onPress, sanitize, validationType, validateOn, validationRequest, validate, transform, minLength, maxLength, showCharacterCount, onChangeText, onValidationChange, leading, phoneCountryCodeAdapter, trailing, onLeadingPress, onTrailingPress, helpIcon, containerStyle, fieldStyle, inputStyle, labelStyle, hintStyle, errorStyle, colors: colorOverrides, onFocus, onBlur, onSubmitEditing, onKeyPress, ...nativeProps } = resolveInputProps(props)
  const { colorModes } = useTheme()
  const colors = useMemo(() => ({ ...getThemeInputColors(colorModes), ...colorOverrides }), [colorModes, colorOverrides])
  const metrics = SIZE_STYLES[size]
  const behavior = useInputBehavior({ maxLength, minLength, onBlur, onChangeText, onFocus, onKeyPress, onValidationChange, validationRequest, preset, phoneCountryCodeAdapter, sanitize, transform, validate, validateOn, validationType, value })
  const model = getInputViewModel({ adapter: phoneCountryCodeAdapter, colors, disabled, error, hint, leading, localError: behavior.localError, metrics, onTrailingPress, overflowError: behavior.overflowError, passwordVisible: behavior.passwordVisible, preset, setPasswordVisible: behavior.setPasswordVisible, size, trailing, variant })
  const style = getFieldStyle({ colors, disabled, focused: behavior.focused, isError: model.isError, isTextarea: model.isTextarea, metrics })
  return (
    <View style={[{ gap: 6, width: '100%' }, containerStyle]}>
      <InputLabel colors={colors} helpIcon={helpIcon} isError={model.isError} label={label} labelStyle={labelStyle} required={required} />
      <InputField countryCode={model.countryCode} disabled={disabled} fieldHeight={model.fieldHeight} fieldStyle={fieldStyle} isTextarea={model.isTextarea} leading={model.leading} onLeadingPress={onLeadingPress} onPress={readOnly ? onPress : undefined} onTrailingPress={model.trailingHandler} style={style} trailing={model.trailing}>
        <InputContent colors={colors} disabled={disabled} inputRef={ref} inputStyle={inputStyle} isTextarea={model.isTextarea} label={label} maxLength={preset === 'phone' ? undefined : behavior.resolvedMaxLength} metrics={metrics} nativeProps={nativeProps} onBlur={behavior.handleBlur} onChangeText={behavior.handleChangeText} onFocus={behavior.handleFocus} onKeyPress={behavior.handleKeyPress} onSubmitEditing={onSubmitEditing} passwordVisible={behavior.passwordVisible} preset={preset} readOnly={readOnly} value={value} />
      </InputField>
      <InputHint colors={colors} errorStyle={errorStyle} hintStyle={hintStyle} isError={model.isError} isPhone={preset === 'phone'} maxLength={behavior.resolvedMaxLength} showCharacterCount={showCharacterCount} text={model.hintText} value={value} />
    </View>
  )
})

CustomInput.displayName = 'CustomInput'
