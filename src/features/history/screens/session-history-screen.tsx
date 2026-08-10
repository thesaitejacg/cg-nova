import { useQuery } from '@tanstack/react-query'
import { Stack, useRouter } from 'expo-router'
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { listSessionHistory } from '@/services/session-history'
import { useTheme } from '@/theme/tokens'

function formatSessionDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function SessionHistoryScreen() {
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { colorModes, radius, spacing, typography } = useTheme()
  const query = useQuery({
    queryKey: ['learning-sessions'],
    queryFn: listSessionHistory,
  })
  const styles = StyleSheet.create({
    card: {
      backgroundColor: colorModes.background.primary,
      borderColor: colorModes.border.secondary,
      borderCurve: 'continuous',
      borderRadius: radius['2xl'],
      borderWidth: 1,
      gap: spacing.sm,
      padding: spacing.xl,
    },
    cardDate: { color: colorModes.text.primary, fontSize: typography.textMd.fontSize, fontWeight: '600' },
    cardStatus: { color: colorModes.text.secondary, fontSize: typography.textSm.fontSize },
    empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing['10xl'] },
    emptyText: { color: colorModes.text.secondary, fontSize: typography.textMd.fontSize, textAlign: 'center' },
    error: { color: colorModes.text.errorPrimary, fontSize: typography.textMd.fontSize, textAlign: 'center' },
    list: { backgroundColor: colorModes.background.secondary, flex: 1 },
    listContent: { gap: spacing.md, paddingBottom: spacing['6xl'], paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
    title: { color: colorModes.text.primary, fontSize: typography.displayXs.fontSize, fontWeight: '700' },
    titleContainer: { backgroundColor: colorModes.background.secondary, paddingBottom: spacing.md, paddingHorizontal: spacing.xl, paddingTop: Math.max(insets.top, spacing.xl) },
    retry: { color: colorModes.foreground.brandPrimary, fontSize: typography.textMd.fontSize, fontWeight: '600' },
  })

  return (
    <View style={styles.list}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.titleContainer}>
        <Text selectable style={styles.title}>History</Text>
      </View>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={query.data ?? []}
        keyExtractor={session => session.id}
        ListEmptyComponent={
          query.isLoading
            ? <ActivityIndicator color={colorModes.foreground.brandPrimary} />
            : (
                <View style={styles.empty}>
                  <Text selectable style={query.isError ? styles.error : styles.emptyText}>
                    {query.isError ? 'Unable to load your conversations.' : 'Your completed conversations will appear here.'}
                  </Text>
                  {query.isError && (
                    <Pressable accessibilityLabel="Retry history" onPress={() => void query.refetch()}>
                      <Text style={styles.retry}>Try again</Text>
                    </Pressable>
                  )}
                </View>
              )
        }
        refreshControl={(
          <RefreshControl
            colors={[colorModes.foreground.brandPrimary]}
            onRefresh={() => void query.refetch()}
            refreshing={query.isRefetching}
            tintColor={colorModes.foreground.brandPrimary}
          />
        )}
        renderItem={({ item }) => (
          <Pressable
            accessibilityHint="Opens the conversation transcript."
            accessibilityLabel={`Open conversation from ${formatSessionDate(item.started_at)}`}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/history/[sessionId]', params: { sessionId: item.id } })}
            style={styles.card}
          >
            <Text selectable style={styles.cardDate}>{formatSessionDate(item.started_at)}</Text>
            <Text selectable style={styles.cardStatus}>{item.status === 'completed' ? 'Completed conversation' : item.status}</Text>
          </Pressable>
        )}
      />
    </View>
  )
}
