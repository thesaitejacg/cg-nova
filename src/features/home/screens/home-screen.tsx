import { useRouter } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { Button } from '@/components/ui/button'
import { colors } from '@/theme/colors'

const styles = StyleSheet.create({
  brand: { color: colors.text, fontSize: 26, fontWeight: '800' },
  container: { backgroundColor: colors.background, flex: 1, justifyContent: 'space-between', padding: 24, paddingBottom: 32, paddingTop: 56 },
  title: { color: colors.text, fontSize: 40, fontWeight: '800', letterSpacing: -1, lineHeight: 48, textAlign: 'center' },
})

export function HomeScreen() {
  const router = useRouter()

  return (
    <View style={styles.container}>
      <Text selectable style={styles.brand}>Nova</Text>
      <Text selectable style={styles.title}>
        Practice English
        {`\n`}
        one conversation at a time.
      </Text>
      <Button title="Start Practice" onPress={() => router.push('/practice')} />
    </View>
  )
}
