import { ScrollView, StyleSheet, View } from 'react-native';

import { AvatarPlaceholder } from '../components/AvatarPlaceholder';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { SessionStatus } from '../components/SessionStatus';
import { SubtitleCard } from '../components/SubtitleCard';

export function PracticeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <SessionStatus />
      <AvatarPlaceholder />
      <SubtitleCard />
      <View style={styles.microphoneArea}>
        <MicrophoneButton />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 24,
    paddingBottom: 32,
    gap: 24,
  },
  microphoneArea: {
    alignItems: 'center',
    paddingTop: 4,
  },
});
