import { Ionicons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { Card, Header, T } from '@/components/ui';
import { C, FORWARD_ICON, ROW } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Account() {
  const { me, logout } = useApp();
  if (!me) return null;

  const items: { t: string; icon: keyof typeof Ionicons.glyphMap; href?: Href; onPress?: () => void; danger?: boolean }[] = [
    { t: 'كتبي المعروضة', icon: 'book-outline', href: '/my-books' },
    { t: 'طلباتي', icon: 'cart-outline', href: '/requests' },
    { t: 'محادثاتي', icon: 'chatbubbles-outline', href: '/chats' },
    { t: 'الإعدادات', icon: 'settings-outline', href: '/settings' },
    {
      t: 'تسجيل الخروج',
      icon: 'log-out-outline',
      danger: true,
      onPress: () => Alert.alert('تسجيل الخروج', 'هل تريد تسجيل الخروج؟', [{ text: 'إلغاء' }, { text: 'خروج', style: 'destructive', onPress: logout }]),
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="حسابي" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 30 }}>
        <Card style={{ padding: 16, flexDirection: ROW, alignItems: 'center', gap: 14 }}>
          <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: '#DCEBE2', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.accent }}>
            <T w="bold" size={28} color={C.primary}>
              {me.name.trim().charAt(0)}
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T w="bold" size={20}>
              {me.name}
            </T>
            <T color={C.sub} size={13}>
              {me.city}
            </T>
            <T color={C.sub} size={12}>
              {me.country}
            </T>
          </View>
        </Card>

        <View style={{ flexDirection: ROW, gap: 12 }}>
          <Card style={{ flex: 1, padding: 16, alignItems: 'center', gap: 2 }}>
            <Ionicons name="star" size={26} color={C.star} />
            <T w="bold" size={30}>
              {me.points}
            </T>
            <T w="semi" color={C.sub}>
              نقطة
            </T>
          </Card>
          <Card style={{ flex: 1, padding: 16, alignItems: 'center', gap: 2 }}>
            <Ionicons name="repeat" size={28} color={C.primary} />
            <T w="bold" size={30}>
              {me.exchanged}
            </T>
            <T w="semi" color={C.sub} size={12} style={{ textAlign: 'center' }}>
              كتب تم تبادلها
            </T>
          </Card>
        </View>

        <View style={{ gap: 10 }}>
          {items.map((i) => (
            <Pressable
              key={i.t}
              onPress={() => (i.onPress ? i.onPress() : i.href && router.push(i.href))}
              style={{ flexDirection: ROW, alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.border }}>
              <Ionicons name={i.icon} size={22} color={i.danger ? C.danger : C.text} />
              <T w="semi" style={{ flex: 1 }} color={i.danger ? C.danger : C.text}>
                {i.t}
              </T>
              {!i.danger && <Ionicons name={FORWARD_ICON} size={18} color="#9AA6A1" />}
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
