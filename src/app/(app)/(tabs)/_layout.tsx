import { Tabs } from 'expo-router'
import { History, Home, Settings } from 'lucide-react-native'

import { useTheme } from '@/theme/tokens'

export default function TabLayout() {
  const { colorModes } = useTheme()

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colorModes.foreground.brandPrimary,
        tabBarInactiveTintColor: colorModes.text.placeholder,
        tabBarStyle: {
          backgroundColor: colorModes.background.primary,
          borderTopColor: colorModes.border.secondary,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs>
  )
}
