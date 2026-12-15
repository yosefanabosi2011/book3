import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCard } from '@/components/book-card';
import { Empty, T } from '@/components/ui';
import { C, FORWARD_ICON, ROW, SHADOW, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';

const SLIDES = [
  { title: 'كتاب واحد ..\nيصنع فرقاً كبيراً', sub: 'مع كتابي، تبادل الكتب مع الناس في مدينتك وبلدك بسهولة وأمان' },
  { title: 'لكل الناس ولكل أنواع الكتب', sub: 'بادل كتاباً بكتاب، أو تبرّع به لمن يحتاجه' },
];

export default function Home() {
  const { me, books, requests } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [slide, setSlide] = useState(0);
  const listRef = useRef<FlatList>(null);
  const bw = width - 32;

  const latest = useMemo(
    () => books.filter((b) => b.status === 'available' && b.ownerId !== me?.id).sort((a, b) => b.createdAt - a.createdAt).slice(0, 10),
    [books, me],
  );
  const pending = requests.filter((r) => r.ownerId === me?.id && r.status === 'pending').length;

  const go = (type: string) => router.push({ pathname: '/search', params: { type } });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.top, { paddingTop: insets.top + 10 }]}>
        <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
          <Pressable onPress={() => router.navigate('/account')} style={s.avatar}>
            <T w="bold" size={16} color={C.primary}>
              {me?.name.trim().charAt(0)}
            </T>
          </Pressable>
          <Pressable onPress={() => router.navigate('/search')} style={[s.search, { flexDirection: ROW }]}>
            <Ionicons name="search" size={20} color={C.primary} />
            <T color={C.sub} style={{ flex: 1 }}>
              ابحث عن كتاب..
            </T>
          </Pressable>
          <Pressable onPress={() => router.navigate('/requests')} hitSlop={8}>
            <Ionicons name="notifications" size={26} color="#fff" />
            {pending > 0 && (
              <View style={s.dot}>
                <T w="bold" size={10} color="#fff">
                  {pending}
                </T>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 30 }}>
        <View>
          <FlatList
            ref={listRef}
            data={SLIDES}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, i) => String(i)}
            onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / bw))}
            getItemLayout={(_, i) => ({ length: bw, offset: bw * i, index: i })}
            renderItem={({ item }) => (
              <View style={[s.banner, { width: bw }]}>
                <View style={s.circle1} />
                <View style={s.circle2} />
                <Ionicons name="library" size={86} color="rgba(255,255,255,0.18)" style={{ position: 'absolute', left: 14, bottom: 10 }} />
                <T w="bold" size={22} color="#fff" style={{ alignSelf: START, lineHeight: 34 }}>
                  {item.title}
                </T>
                <T size={13} color="#D5EADD" style={{ alignSelf: START, marginTop: 6 }}>
                  {item.sub}
                </T>
              </View>
            )}
          />
          <View style={{ flexDirection: ROW, gap: 6, position: 'absolute', bottom: 12, alignSelf: START, marginHorizontal: 18 }}>
            {SLIDES.map((_, i) => (
              <View key={i} style={{ width: i === slide ? 18 : 8, height: 8, borderRadius: 4, backgroundColor: i === slide ? '#fff' : 'rgba(255,255,255,0.45)' }} />
            ))}
          </View>
        </View>

        <View style={{ flexDirection: ROW, gap: 10 }}>
          {[
            { t: 'تبادل', icon: 'swap-horizontal', type: 'exchange', c: C.primary },
            { t: 'تبرّع', icon: 'gift', type: 'donate', c: C.warn },
            { t: 'احصل على كتاب', icon: 'download', type: '', c: '#2D7DD2' },
          ].map((a) => (
            <Pressable key={a.t} onPress={() => go(a.type)} style={[s.action, SHADOW]}>
              <View style={[s.actionIcon, { backgroundColor: a.c + '1F' }]}>
                <Ionicons name={a.icon as any} size={22} color={a.c} />
              </View>
              <T w="semi" size={12} style={{ textAlign: 'center' }}>
                {a.t}
              </T>
            </Pressable>
          ))}
        </View>

        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center' }}>
          <T w="bold" size={17}>
            🔥 أحدث الكتب المضافة
          </T>
          <Pressable onPress={() => router.navigate('/search')} style={{ flexDirection: ROW, alignItems: 'center' }}>
            <T size={12} color={C.primary} w="semi">
              عرض الكل
            </T>
            <Ionicons name={FORWARD_ICON} size={14} color={C.primary} />
          </Pressable>
        </View>

        <View style={{ gap: 10 }}>
          {latest.length === 0 ? <Empty icon="book-outline" text="لا توجد كتب متاحة حالياً" /> : latest.map((b) => <BookCard key={b.id} book={b} />)}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  top: { backgroundColor: C.dark, paddingHorizontal: 16, paddingBottom: 16, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#DCEBE2', alignItems: 'center', justifyContent: 'center' },
  search: { flex: 1, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', paddingHorizontal: 14, gap: 8 },
  dot: { position: 'absolute', top: -4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  banner: { height: 150, borderRadius: 22, backgroundColor: C.primary, padding: 20, justifyContent: 'center', overflow: 'hidden' },
  circle1: { position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: C.mid, opacity: 0.5, top: -60, left: -30 },
  circle2: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: C.accent, opacity: 0.35, bottom: -50, right: -20 },
  action: { flex: 1, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 12, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: C.border },
  actionIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
