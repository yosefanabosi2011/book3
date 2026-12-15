import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header, T } from '@/components/ui';
import { C, END, FONT, ROW, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { me, requests, messages, userById, bookById, sendMessage } = useApp();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const list = useRef<FlatList>(null);

  const req = requests.find((r) => r.id === id);
  const other = req ? userById(req.ownerId === me?.id ? req.requesterId : req.ownerId) : undefined;
  const book = req ? bookById(req.bookId) : undefined;
  const msgs = messages.filter((m) => m.requestId === id);

  const send = () => {
    if (!text.trim()) return;
    sendMessage(id, text);
    setText('');
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={other?.name ?? 'محادثة'} back />
      {book && (
        <View style={{ backgroundColor: C.light, paddingVertical: 6, alignItems: 'center' }}>
          <T size={12} w="semi" color={C.primary}>
            {book.title}
          </T>
        </View>
      )}
      <FlatList
        ref={list}
        data={msgs}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 14, gap: 8 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const mine = item.senderId === me?.id;
          return (
            <View style={{ alignSelf: mine ? START : END, maxWidth: '80%', backgroundColor: mine ? C.primary : '#fff', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 9, borderWidth: mine ? 0 : 1, borderColor: C.border }}>
              <T color={mine ? '#fff' : C.text}>{item.text}</T>
            </View>
          );
        }}
      />
      <View style={{ flexDirection: ROW, alignItems: 'center', gap: 8, padding: 10, paddingBottom: insets.bottom + 10, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.border }}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="اكتب رسالة..."
          placeholderTextColor="#9AA6A1"
          style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: '#F1F2EF', paddingHorizontal: 16, fontFamily: FONT.regular, fontSize: 14 }}
          onSubmitEditing={send}
        />
        <Pressable onPress={send} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="send" size={18} color="#fff" style={{ transform: [{ scaleX: -1 }] }} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
