import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

import type { SessionSubtitle } from '../types';

type SubtitleCardProps = {
  subtitle: SessionSubtitle;
};

export function SubtitleCard({ subtitle }: SubtitleCardProps) {
  if (!subtitle.text) return null;

  return (
    <View style={styles.card}>
      <Text selectable style={styles.label}>
        {subtitle.speaker.toUpperCase()}
      </Text>
      <ScrollView nestedScrollEnabled showsVerticalScrollIndicator style={styles.scroll}>
        <Text selectable style={styles.subtitle}>
          {subtitle.text}
        </Text>
      </ScrollView>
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
  scroll: { maxHeight: 112 },
  subtitle: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 25,
  },
});
