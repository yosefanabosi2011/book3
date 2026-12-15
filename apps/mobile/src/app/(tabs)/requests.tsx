import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { BookCover } from '@/components/book-cover';
import { Badge, Button, Card, Empty, Header, T } from '@/components/ui';
import { REQUEST_LABEL } from '@/constants/data';
import { C, ROW } from '@/constants/theme';
import { useApp } from '@/store/app-context';
import type { BookRequest } from '@/types';

const STATUS_COLOR = { pending: C.warn, accepted: C.accent, rejected: C.danger, completed: C.primary, cancelled: C.sub } as const;

function RequestCard({ r, incoming }: { r: BookRequest; incoming: boolean }) {
  const { bookById, userById, respondRequest, cancelRequest, completeRequest } = useApp();
  const book = bookById(r.bookId);
  const offered = r.offeredBookId ? bookById(r.offeredBookId) : undefined;
  const other = userById(incoming ? r.requesterId : r.ownerId);
  if (!book) return null;

  return (
    <Card style={{ padding: 12, gap: 10 }}>
      <View style={{ flexDirection: ROW, gap: 12 }}>
        <BookCover book={book} width={60} />
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center' }}>
            <T w="bold" numberOfLines={1} style={{ flex: 1 }}>
              {book.title}
            </T>
            <Badge text={REQUEST_LABEL[r.status]} color={STATUS_COLOR[r.status]} />
          </View>
          <T size={12} color={C.sub}>
            {incoming ? 'طلب من' : 'صاحب الكتاب'}: {other?.name}
          </T>
          <T size={12} color={C.sub}>
            {offered ? `مقابل: ${offered.title}` : book.type === 'donate' ? 'كتاب متبرَّع به' : 'بدون كتاب مقابل'}
          </T>
        </View>
      </View>

      <View style={{ flexDirection: ROW, gap: 8 }}>
        {incoming && r.status === 'pending' && (
          <>
            <Button title="قبول" style={{ flex: 1, height: 42 }} onPress={() => respondRequest(r.id, true)} />
            <Button title="رفض" variant="outline" style={{ flex: 1, height: 42 }} onPress={() => respondRequest(r.id, false)} />
          </>
        )}
        {incoming && r.status === 'accepted' && (
          <Button
            title="تم التسليم"
            icon="checkmark-done"
            style={{ flex: 1, height: 42 }}
            onPress={() => Alert.alert('تأكيد التسليم', 'هل سلّمت الكتاب فعلاً؟ سيتم احتساب النقاط.', [{ text: 'إلغاء' }, { text: 'نعم', onPress: () => completeRequest(r.id) }])}
          />
        )}
        {(r.status === 'pending' && !incoming) || (r.status === 'accepted') ? (
          <Button
            title="إلغاء الطلب"
            variant="outline"
            style={{ flex: 1, height: 42 }}
            onPress={() => Alert.alert('إلغاء الطلب', 'هل تريد إلغاء هذا الطلب؟', [{ text: 'لا' }, { text: 'نعم', style: 'destructive', onPress: () => cancelRequest(r.id) }])}
          />
        ) : null}
        <Button title="محادثة" icon="chatbubbles-outline" variant="soft" style={{ flex: 1, height: 42 }} onPress={() => router.push({ pathname: '/chat/[id]', params: { id: r.id } })} />
      </View>
    </Card>
  );
}

export default function Requests() {
  const { me, requests } = useApp();
  const [tab, setTab] = useState<'in' | 'out'>('in');
  const incoming = requests.filter((r) => r.ownerId === me?.id);
  const outgoing = requests.filter((r) => r.requesterId === me?.id);
  const list = tab === 'in' ? incoming : outgoing;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="طلباتي" />
      <View style={{ flexDirection: ROW, margin: 16, marginBottom: 6, backgroundColor: '#E9ECE8', borderRadius: 16, padding: 4 }}>
        {[
          { k: 'in', t: `الواردة (${incoming.length})` },
          { k: 'out', t: `الصادرة (${outgoing.length})` },
        ].map((x) => (
          <Pressable key={x.k} onPress={() => setTab(x.k as 'in' | 'out')} style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === x.k ? '#fff' : 'transparent' }}>
            <T w="bold" size={13} color={tab === x.k ? C.primary : C.sub}>
              {x.t}
            </T>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 30 }}>
        {list.length === 0 ? (
          <Empty icon="clipboard-outline" text={tab === 'in' ? 'لا توجد طلبات على كتبك بعد' : 'لم تطلب أي كتاب بعد. تصفّح الكتب واطلب ما تحتاجه.'} />
        ) : (
          list.map((r) => <RequestCard key={r.id} r={r} incoming={tab === 'in'} />)
        )}
      </ScrollView>
    </View>
  );
}
