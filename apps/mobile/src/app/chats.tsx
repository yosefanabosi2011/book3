import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Empty, Header, T } from '@/components/ui';
import { C, FORWARD_ICON, ROW } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Chats() {
  const { me, requests, messages, userById, bookById } = useApp();
  const mine = requests.filter((r) => r.ownerId === me?.id || r.requesterId === me?.id);
  const rows = mine
    .map((r) => {
      const msgs = messages.filter((m) => m.requestId === r.id);
      return { r, last: msgs[msgs.length - 1] };
    })
    .sort((a, b) => (b.last?.createdAt ?? b.r.createdAt) - (a.last?.createdAt ?? a.r.createdAt));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="محادثاتي" back />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {rows.length === 0 && <Empty icon="chatbubbles-outline" text="لا توجد محادثات بعد. تبدأ المحادثة عند طلب كتاب." />}
        {rows.map(({ r, last }) => {
          const other = userById(r.ownerId === me?.id ? r.requesterId : r.ownerId);
          const book = bookById(r.bookId);
          return (
            <Pressable key={r.id} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: r.id } })} style={{ flexDirection: ROW, alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: C.border }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: '#DCEBE2', alignItems: 'center', justifyContent: 'center' }}>
                <T w="bold" size={18} color={C.primary}>
                  {other?.name.charAt(0)}
                </T>
              </View>
              <View style={{ flex: 1 }}>
                <T w="bold">{other?.name}</T>
                <T size={11} color={C.primary}>
                  {book?.title}
                </T>
                <T size={12} color={C.sub} numberOfLines={1}>
                  {last?.text ?? '—'}
                </T>
              </View>
              <Ionicons name={FORWARD_ICON} size={18} color="#9AA6A1" />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
