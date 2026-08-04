import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

export function MicrophoneButton() {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityHint="Audio capture will be enabled in a later phase."
        accessibilityLabel="Microphone setup pending"
        accessibilityRole="button"
        disabled
        style={styles.button}
      >
        <View style={styles.microphoneStem} />
        <View style={styles.microphoneBody} />
      </Pressable>
      <Text selectable style={styles.label}>
        Microphone setup arrives next
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: colors.brandSoft,
    borderColor: '#D8D5FF',
    borderCurve: 'continuous',
    borderRadius: 999,
    borderWidth: 1,
    height: 76,
    justifyContent: 'center',
    opacity: 0.85,
    width: 76,
  },
  container: {
    alignItems: 'center',
    gap: 10,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
  },
  microphoneBody: {
    backgroundColor: colors.brand,
    borderCurve: 'continuous',
    borderRadius: 12,
    height: 27,
    width: 18,
  },
  microphoneStem: {
    borderBottomColor: colors.brand,
    borderBottomWidth: 3,
    borderCurve: 'continuous',
    height: 35,
    marginTop: 30,
    position: 'absolute',
    width: 30,
  },
});
