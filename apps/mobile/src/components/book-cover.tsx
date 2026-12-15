import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { T } from '@/components/ui';
import { CATEGORY_COLORS } from '@/constants/data';
import type { Book } from '@/types';

export function BookCover({ book, width = 90 }: { book: Pick<Book, 'title' | 'author' | 'category' | 'imageUri'>; width?: number }) {
  const height = width * 1.33;
  const [bg, fg] = CATEGORY_COLORS[book.category] ?? CATEGORY_COLORS['أخرى'];
  if (book.imageUri) {
    return <Image source={{ uri: book.imageUri }} style={{ width, height, borderRadius: 8 }} contentFit="cover" />;
  }
  return (
    <View style={[s.cover, { width, height, backgroundColor: bg }]}>
      <View style={s.spine} />
      <T w="bold" size={Math.max(11, width / 7)} color={fg} style={{ textAlign: 'center' }} numberOfLines={4}>
        {book.title}
      </T>
      {!!book.author && (
        <T size={Math.max(9, width / 10)} color={fg} style={{ textAlign: 'center', opacity: 0.85 }} numberOfLines={2}>
          {book.author}
        </T>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  cover: { borderRadius: 8, alignItems: 'center', justifyContent: 'center', padding: 8, paddingHorizontal: 10, gap: 4, overflow: 'hidden' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 7, backgroundColor: 'rgba(0,0,0,0.22)' },
});
