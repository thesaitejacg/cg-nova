import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import type { RootStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList, 'Home'>>();

  return (
    <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>N</Text>
        </View>
        <Text selectable style={styles.eyebrow}>
          SPEAK WITH CONFIDENCE
        </Text>
        <Text selectable style={styles.title}>
          Practice English{`\n`}one conversation at a time.
        </Text>
        <Text selectable style={styles.subtitle}>
          Nova gives you a calm space to build fluency through short, focused speaking sessions.
        </Text>
      </View>

      <View style={styles.benefits}>
        <Benefit description="Speak naturally with an on-screen coach." title="Guided practice" />
        <Benefit description="Follow every exchange with clear subtitles." title="Stay on track" />
        <Benefit
          description="Build a consistent speaking habit, your way."
          title="Practice daily"
        />
      </View>

      <PrimaryButton label="Start Practice" onPress={() => navigation.navigate('Practice')} />
    </ScrollView>
  );
}

type BenefitProps = {
  description: string;
  title: string;
};

function Benefit({ description, title }: BenefitProps) {
  return (
    <View style={styles.benefit}>
      <View style={styles.benefitMarker} />
      <View style={styles.benefitCopy}>
        <Text selectable style={styles.benefitTitle}>
          {title}
        </Text>
        <Text selectable style={styles.benefitDescription}>
          {description}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  benefit: {
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderCurve: 'continuous',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  benefitCopy: {
    flex: 1,
    gap: 4,
  },
  benefitDescription: {
    color: colors.textSubtle,
    fontSize: 14,
    lineHeight: 20,
  },
  benefitMarker: {
    backgroundColor: colors.brandSoft,
    borderCurve: 'continuous',
    borderRadius: 99,
    height: 10,
    marginTop: 5,
    width: 10,
  },
  benefitTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  benefits: {
    gap: 12,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingBottom: 32,
    gap: 28,
  },
  eyebrow: {
    color: colors.brand,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  hero: {
    gap: 16,
    paddingTop: 24,
  },
  heroBadge: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderCurve: 'continuous',
    borderRadius: 24,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  heroBadgeText: {
    color: colors.textInverse,
    fontSize: 30,
    fontWeight: '800',
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  subtitle: {
    color: colors.textSubtle,
    fontSize: 16,
    lineHeight: 24,
  },
});
