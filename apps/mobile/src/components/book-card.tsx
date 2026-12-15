import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookCover } from '@/components/book-cover';
import { Badge, T } from '@/components/ui';
import { TYPE_LABEL } from '@/constants/data';
import { C, ROW, SHADOW } from '@/constants/theme';
import { useApp } from '@/store/app-context';
import type { Book } from '@/types';

export function BookCard({ book, grid }: { book: Book; grid?: boolean }) {
  const { favorites, toggleFavorite } = useApp();
  const fav = favorites.includes(book.id);
  const open = () => router.push({ pathname: '/book/[id]', params: { id: book.id } });
  const heart = (
    <Pressable onPress={() => toggleFavorite(book.id)} hitSlop={10}>
      <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? '#E5484D' : C.sub} />
    </Pressable>
  );
  const status =
    book.status === 'available' ? (
      <Badge text={TYPE_LABEL[book.type]} color={book.type === 'donate' ? C.warn : C.accent} />
    ) : (
      <Badge text={book.status === 'reserved' ? 'محجوز' : 'تم التسليم'} color={C.sub} />
    );

  if (grid) {
    return (
      <Pressable onPress={open} style={[s.gridCard, { flex: 1 }]}>
        <View style={{ alignItems: 'center', marginBottom: 8 }}>
          <BookCover book={book} width={110} />
        </View>
        <T w="bold" numberOfLines={1}>
          {book.title}
        </T>
        <T size={12} color={C.sub} numberOfLines={1}>
          {book.author || book.category}
        </T>
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
          {status}
          {heart}
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable onPress={open} style={[s.rowCard, { flexDirection: ROW }]}>
      <BookCover book={book} width={64} />
      <View style={{ flex: 1, gap: 2 }}>
        <T w="bold" numberOfLines={1}>
          {book.title}
        </T>
        <T size={12} color={C.sub} numberOfLines={1}>
          {book.author ? book.author + ' · ' : ''}{book.city}
        </T>
        <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
          {status}
          {heart}
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  gridCard: { backgroundColor: '#fff', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: C.border, ...SHADOW },
  rowCard: { backgroundColor: '#fff', borderRadius: 18, padding: 12, gap: 12, alignItems: 'center', borderWidth: 1, borderColor: C.border, ...SHADOW },
});
