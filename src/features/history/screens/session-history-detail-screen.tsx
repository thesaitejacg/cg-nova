import { useQuery } from '@tanstack/react-query'
import { Stack, useLocalSearchParams } from 'expo-router'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { getSessionHistoryDetails } from '@/services/session-history'
import { useTheme } from '@/theme/tokens'

function speakerLabel(speaker: string): string {
  return speaker === 'user' ? 'You' : 'Nova'
}

export function SessionHistoryDetailScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>()
  const { colorModes, radius, spacing, typography } = useTheme()
  const query = useQuery({
    enabled: Boolean(sessionId),
    queryKey: ['learning-session', sessionId],
    queryFn: () => getSessionHistoryDetails(sessionId),
  })
  const styles = StyleSheet.create({
    content: { gap: spacing.lg, padding: spacing.xl },
    empty: { alignItems: 'center', flex: 1, gap: spacing.md, justifyContent: 'center', padding: spacing['4xl'] },
    error: { color: colorModes.text.errorPrimary, fontSize: typography.textMd.fontSize, textAlign: 'center' },
    retry: { color: colorModes.foreground.brandPrimary, fontSize: typography.textMd.fontSize, fontWeight: '600' },
    screen: { backgroundColor: colorModes.background.secondary, flex: 1 },
    turn: {
      alignSelf: 'flex-start',
      backgroundColor: colorModes.background.primary,
      borderCurve: 'continuous',
      borderRadius: radius['2xl'],
      gap: spacing.xs,
      maxWidth: '88%',
      padding: spacing.lg,
    },
    userTurn: { alignSelf: 'flex-end', backgroundColor: colorModes.background.brandPrimary },
    speaker: { color: colorModes.text.tertiary, fontSize: typography.textSm.fontSize, fontWeight: '600' },
    transcript: { color: colorModes.text.primary, fontSize: typography.textMd.fontSize, lineHeight: typography.textMd.lineHeight },
  })

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: true, title: 'Conversation' }} />
      {query.isLoading && <View style={styles.empty}><ActivityIndicator color={colorModes.foreground.brandPrimary} /></View>}
      {query.isError && (
        <View style={styles.empty}>
          <Text selectable style={styles.error}>Unable to load this conversation.</Text>
          <Pressable accessibilityLabel="Retry conversation" onPress={() => void query.refetch()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      )}
      {query.data && (
        <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
          {query.data.turns.length === 0 && (
            <View style={styles.empty}>
              <Text selectable style={styles.error}>This conversation has no saved turns yet.</Text>
            </View>
          )}
          {query.data.turns.map(turn => (
            <View key={`${turn.created_at}-${turn.speaker}`} style={[styles.turn, turn.speaker === 'user' && styles.userTurn]}>
              <Text selectable style={styles.speaker}>{speakerLabel(turn.speaker)}</Text>
              <Text selectable style={styles.transcript}>{turn.transcript}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  )
}
