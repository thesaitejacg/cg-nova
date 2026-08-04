import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';

type MicrophoneButtonProps = {
  disabled: boolean;
  isRecording: boolean;
  onPress: () => void;
};

export function MicrophoneButton({ disabled, isRecording, onPress }: MicrophoneButtonProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityHint={isRecording ? 'Stops audio recording.' : 'Starts audio recording.'}
        accessibilityLabel={isRecording ? 'Stop recording' : 'Start recording'}
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.button,
          isRecording && styles.buttonRecording,
          disabled && styles.buttonDisabled,
        ]}
      >
        <View style={styles.microphoneStem} />
        <View style={styles.microphoneBody} />
      </Pressable>
      <Text selectable style={styles.label}>
        {isRecording ? 'Listening… tap to stop' : 'Tap to speak'}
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
    width: 76,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonRecording: {
    backgroundColor: '#E7F6EC',
    borderColor: '#ABEFBE',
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
