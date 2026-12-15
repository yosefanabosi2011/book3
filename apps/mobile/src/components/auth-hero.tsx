import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from '@/components/ui';
import { C } from '@/constants/theme';

export function AuthHero({ compact }: { compact?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: C.dark,
        paddingTop: insets.top + (compact ? 16 : 36),
        paddingBottom: compact ? 36 : 56,
        alignItems: 'center',
        gap: 6,
        overflow: 'hidden',
      }}>
      <View style={{ position: 'absolute', top: -40, right: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: C.mid, opacity: 0.45 }} />
      <View style={{ position: 'absolute', bottom: -60, left: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: C.accent, opacity: 0.3 }} />
      <Ionicons name="library" size={compact ? 40 : 58} color="#fff" />
      <T w="bold" size={compact ? 30 : 40} color="#fff">
        كتابي
      </T>
      <T color="#CFE8D9" size={14}>
        شارك. استفد.. معاً نرتقي
      </T>
    </View>
  );
}
