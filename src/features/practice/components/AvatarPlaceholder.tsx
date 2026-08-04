import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { colors } from '@/theme/colors';

export function AvatarPlaceholder() {
  const { width } = useWindowDimensions();
  const avatarSize = Math.min(Math.max(width - 96, 220), 300);

  return (
    <View style={styles.container}>
      <View style={[styles.avatar, { height: avatarSize, width: avatarSize }]}>
        <View style={styles.avatarInner}>
          <Text selectable style={styles.initials}>
            N
          </Text>
        </View>
      </View>
      <Text selectable style={styles.caption}>
        Nova avatar preview
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.brandSoft,
    borderColor: '#D8D5FF',
    borderCurve: 'continuous',
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
  },
  avatarInner: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    borderCurve: 'continuous',
    borderRadius: 999,
    height: '64%',
    justifyContent: 'center',
    width: '64%',
  },
  caption: {
    color: colors.muted,
    fontSize: 13,
  },
  container: {
    alignItems: 'center',
    gap: 12,
  },
  initials: {
    color: colors.textInverse,
    fontSize: 54,
    fontWeight: '800',
  },
});
