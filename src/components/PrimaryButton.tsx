import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type PrimaryButtonProps = {
  accessibilityLabel?: string;
  compact?: boolean;
  disabled?: boolean;
  label: string;
  onPress?: () => void;
};

export function PrimaryButton({
  accessibilityLabel,
  compact = false,
  disabled,
  label,
  onPress,
}: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        disabled && styles.buttonDisabled,
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderCurve: 'continuous',
    borderRadius: 16,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 20,
  },
  buttonPressed: {
    backgroundColor: colors.brandDark,
  },
  buttonCompact: { minHeight: 44, paddingHorizontal: 16 },
  buttonDisabled: {
    opacity: 0.5,
  },
  label: {
    color: colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
  labelCompact: { fontSize: 14 },
});
