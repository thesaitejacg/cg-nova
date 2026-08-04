import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

export function SubtitleCard() {
  return (
    <View style={styles.card}>
      <Text selectable style={styles.label}>
        NOVA
      </Text>
      <Text selectable style={styles.subtitle}>
        Hi! I’m Nova. When you’re ready, tap the microphone and introduce yourself.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderCurve: 'continuous',
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    padding: 20,
  },
  label: {
    color: colors.brand,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  subtitle: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 25,
  },
});
