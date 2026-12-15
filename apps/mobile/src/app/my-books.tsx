import React from 'react';
import { ScrollView, View } from 'react-native';

import { BookCard } from '@/components/book-card';
import { Empty, Header } from '@/components/ui';
import { C } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function MyBooks() {
  const { me, books } = useApp();
  const mine = books.filter((b) => b.ownerId === me?.id).sort((a, b) => b.createdAt - a.createdAt);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="كتبي المعروضة" back />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {mine.length === 0 ? <Empty icon="book-outline" text="لم تضف أي كتاب بعد" /> : mine.map((b) => <BookCard key={b.id} book={b} />)}
      </ScrollView>
    </View>
  );
}
