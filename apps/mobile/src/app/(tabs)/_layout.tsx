import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, FONT, isRTL } from '@/constants/theme';
import { useApp } from '@/store/app-context';

type IconName = keyof typeof Ionicons.glyphMap;

const SCREENS: { name: string; title: string; icon: IconName; iconOn: IconName }[] = [
  { name: 'index', title: 'الرئيسية', icon: 'home-outline', iconOn: 'home' },
  { name: 'search', title: 'بحث', icon: 'search-outline', iconOn: 'search' },
  { name: 'add', title: 'إضافة كتاب', icon: 'add-circle-outline', iconOn: 'add-circle' },
  { name: 'requests', title: 'طلباتي', icon: 'clipboard-outline', iconOn: 'clipboard' },
  { name: 'account', title: 'حسابي', icon: 'person-outline', iconOn: 'person' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { me, requests } = useApp();
  const pending = requests.filter((r) => r.ownerId === me?.id && r.status === 'pending').length;
  // In a left-to-right container the tab order must be reversed so "Home" sits on the right.
  const ordered = isRTL ? SCREENS : [...SCREENS].reverse();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: '#8A9791',
        tabBarLabelStyle: { fontFamily: FONT.semi, fontSize: 11 },
        tabBarStyle: { height: 58 + insets.bottom, paddingBottom: insets.bottom + 4, paddingTop: 6, backgroundColor: '#fff', borderTopColor: C.border },
      }}>
      {ordered.map((s) => (
        <Tabs.Screen
          key={s.name}
          name={s.name}
          options={{
            title: s.title,
            tabBarBadge: s.name === 'requests' && pending > 0 ? pending : undefined,
            tabBarIcon: ({ color, focused, size }) => (
              <View>
                <Ionicons name={focused ? s.iconOn : s.icon} size={s.name === "add" ? size + 4 : size} color={color as string} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
