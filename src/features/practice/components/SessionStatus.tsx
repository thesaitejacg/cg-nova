import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

import type { PracticeSessionStatus } from '../types';

type SessionStatusProps = {
  status: PracticeSessionStatus;
};

const labels: Record<PracticeSessionStatus, string> = {
  connecting: 'Preparing your coach',
  error: 'Session needs attention',
  idle: 'Getting ready',
  ready: 'Ready to practice',
  recording: 'Listening',
  speaking: 'Leo is speaking',
};

export function SessionStatus({ status }: SessionStatusProps) {
  return (
    <View accessibilityLabel={`Session status: ${labels[status]}`} style={styles.container}>
      <View style={styles.indicator} />
      <Text selectable style={styles.label}>
        {labels[status]}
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
