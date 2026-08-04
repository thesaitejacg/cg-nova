import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '@/features/home';
import { PracticeScreen } from '@/features/practice';
import { colors } from '@/theme/colors';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen component={HomeScreen} name="Home" options={{ title: 'Nova' }} />
        <Stack.Screen component={PracticeScreen} name="Practice" options={{ title: 'Practice' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
