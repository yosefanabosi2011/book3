import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookCover } from '@/components/book-cover';
import { Badge, Button, Card, Empty, Header, T } from '@/components/ui';
import { TYPE_LABEL } from '@/constants/data';
import { C, FONT, ROW, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';

function Row({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.light, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={C.primary} />
      </View>
      <T style={{ flex: 1 }}>
        <T w="bold">{label}: </T>
        {value}
      </T>
    </View>
  );
}

export default function BookDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, bookById, userById, books, requests, createRequest, deleteBook } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const book = bookById(id);
  if (!book) {
    return (
      <View style={{ flex: 1 }}>
        <Header title="تفاصيل الكتاب" back />
        <Empty icon="book-outline" text="هذا الكتاب غير موجود" />
      </View>
    );
  }
  const owner = userById(book.ownerId);
  const mine = book.ownerId === me?.id;
  const myBooks = books.filter((b) => b.ownerId === me?.id && b.status === 'available');
  const existing = requests.find((r) => r.bookId === book.id && r.requesterId === me?.id && (r.status === 'pending' || r.status === 'accepted'));
  const isDonation = book.type === 'donate';

  const send = () => {
    const err = createRequest(book.id, isDonation ? null : offer, note);
    if (err) return Alert.alert('تعذّر الطلب', err);
    setOpen(false);
    setNote('');
    Alert.alert('تم إرسال الطلب ✅', 'سيصلك الرد من صاحب الكتاب في "طلباتي".', [{ text: 'حسناً', onPress: () => router.navigate('/requests') }]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="تفاصيل الكتاب" back />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
        <Card style={{ padding: 16, alignItems: 'center', gap: 12 }}>
          <View>
            <BookCover book={book} width={150} />
            <View style={{ position: 'absolute', bottom: -8, right: -8 }}>
              <Badge
                text={book.status === 'available' ? 'متاح' : book.status === 'reserved' ? 'محجوز' : 'تم التسليم'}
                color={book.status === 'available' ? C.accent : C.sub}
              />
            </View>
          </View>
          <T w="bold" size={21} style={{ textAlign: 'center' }}>
            {book.title}
          </T>
          <Badge text={TYPE_LABEL[book.type]} color={isDonation ? C.warn : C.primary} bg={isDonation ? '#FBEFD9' : C.light} />
        </Card>

        <Card style={{ padding: 16, gap: 12 }}>
          {!!book.author && <Row icon="person" label="المؤلف" value={book.author} />}
          <Row icon="pricetag" label="التصنيف" value={book.category} />
          {!!book.grade && <Row icon="school" label="الصف" value={book.grade} />}
          <Row icon="location" label="المكان" value={`${book.city}، ${book.country}`} />
          <Row icon="sparkles" label="الحالة" value={book.condition} />
          <View style={{ gap: 4 }}>
            <T w="bold" style={{ alignSelf: START }}>
              وصف الكتاب:
            </T>
            <T color={C.sub}>{book.description || 'لا يوجد وصف'}</T>
          </View>
        </Card>

        <Card style={{ padding: 14, flexDirection: ROW, alignItems: 'center', gap: 12 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#DCEBE2', alignItems: 'center', justifyContent: 'center' }}>
            <T w="bold" size={20} color={C.primary}>
              {owner?.name.charAt(0)}
            </T>
          </View>
          <View style={{ flex: 1 }}>
            <T size={12} color={C.sub}>
              صاحب الكتاب:
            </T>
            <T w="bold" size={16}>
              {owner?.name}
            </T>
          </View>
        </Card>

        {mine ? (
          <Button
            title="حذف الكتاب"
            variant="danger"
            icon="trash-outline"
            onPress={() => Alert.alert('حذف الكتاب', 'سيتم إلغاء الطلبات المرتبطة به. متابعة؟', [{ text: 'إلغاء' }, { text: 'حذف', style: 'destructive', onPress: () => { deleteBook(book.id); router.back(); } }])}
          />
        ) : existing ? (
          <Button title="لديك طلب على هذا الكتاب" variant="soft" icon="time-outline" onPress={() => router.navigate('/requests')} />
        ) : (
          <Button title="طلب الحصول على الكتاب" icon="paper-plane" disabled={book.status !== 'available'} onPress={() => setOpen(true)} />
        )}
      </ScrollView>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} onPress={() => setOpen(false)} />
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: insets.bottom + 16, gap: 10 }}>
          <T w="bold" size={17} style={{ textAlign: 'center' }}>
            {isDonation ? 'طلب كتاب متبرَّع به' : 'ماذا تقدّم مقابل هذا الكتاب؟'}
          </T>
          {!isDonation && (
            <ScrollView style={{ maxHeight: 230 }} contentContainerStyle={{ gap: 8 }}>
              {myBooks.map((b) => (
                <Pressable key={b.id} onPress={() => setOffer(b.id)} style={{ flexDirection: ROW, alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, borderWidth: 1.5, borderColor: offer === b.id ? C.primary : C.border, backgroundColor: offer === b.id ? C.light : '#fff' }}>
                  <Ionicons name={offer === b.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={C.primary} />
                  <T w="semi" style={{ flex: 1 }}>
                    {b.title}
                  </T>
                </Pressable>
              ))}
              <Pressable onPress={() => setOffer(null)} style={{ flexDirection: ROW, alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, borderWidth: 1.5, borderColor: offer === null ? C.primary : C.border, backgroundColor: offer === null ? C.light : '#fff' }}>
                <Ionicons name={offer === null ? 'radio-button-on' : 'radio-button-off'} size={20} color={C.primary} />
                <T w="semi" style={{ flex: 1 }}>
                  بدون تقديم كتاب (صاحب الكتاب يقرّر)
                </T>
              </Pressable>
              {myBooks.length === 0 && (
                <T size={12} color={C.sub}>
                  لا تملك كتباً معروضة للتبادل. أضف كتاباً من تبويب &quot;إضافة كتاب&quot;.
                </T>
              )}
            </ScrollView>
          )}
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="رسالة لصاحب الكتاب (اختياري)"
            placeholderTextColor="#9AA6A1"
            multiline
            style={{ minHeight: 60, borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 12, fontFamily: FONT.regular, fontSize: 14, textAlignVertical: 'top' }}
          />
          <Button title="إرسال الطلب" icon="paper-plane" onPress={send} />
        </View>
      </Modal>
    </View>
  );
}
