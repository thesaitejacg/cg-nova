import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';

type PrimaryButtonProps = Pick<
  ComponentProps<typeof Pressable>,
  'accessibilityLabel' | 'onPress'
> & {
  label: string;
};

export function PrimaryButton({ accessibilityLabel, label, onPress }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
    >
      <Text style={styles.label}>{label}</Text>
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
  label: {
    color: colors.textInverse,
    fontSize: 16,
    fontWeight: '700',
  },
});
