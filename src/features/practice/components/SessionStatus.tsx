import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

export function SessionStatus() {
  return (
    <View accessibilityLabel="Session status: ready" style={styles.container}>
      <View style={styles.indicator} />
      <Text selectable style={styles.label}>
        Ready to practice
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.successSoft,
    borderCurve: 'continuous',
    borderRadius: 99,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  indicator: {
    backgroundColor: colors.success,
    borderCurve: 'continuous',
    borderRadius: 99,
    height: 8,
    width: 8,
  },
  label: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '700',
  },
});
