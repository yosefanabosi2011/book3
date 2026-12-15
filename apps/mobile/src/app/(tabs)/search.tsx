import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { BookCard } from '@/components/book-card';
import { Select } from '@/components/select';
import { Button, Empty, Field, Header, T } from '@/components/ui';
import { CATEGORIES, CITIES, COUNTRIES, GRADES, SCHOOL_CATEGORY } from '@/constants/data';
import { C, ROW } from '@/constants/theme';
import { useApp } from '@/store/app-context';

const TYPES = [
  { v: '', t: 'الكل' },
  { v: 'exchange', t: 'للتبادل' },
  { v: 'donate', t: 'للتبرع' },
];

export default function Search() {
  const { books, me } = useApp();
  const params = useLocalSearchParams<{ type?: string }>();
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [grade, setGrade] = useState('');
  const [category, setCategory] = useState('');
  const [showFilters, setShowFilters] = useState(true);

  const [lastParam, setLastParam] = useState(params.type);
  if (params.type !== lastParam) {
    setLastParam(params.type);
    if (params.type !== undefined) setType(params.type);
  }

  const results = useMemo(
    () =>
      books
        .filter((b) => b.status === 'available' && b.ownerId !== me?.id)
        .filter((b) => !type || b.type === type)
        .filter((b) => !country || b.country === country)
        .filter((b) => !city || b.city === city)
        .filter((b) => !category || b.category === category)
        .filter((b) => !grade || b.grade === grade)
        .filter((b) => !q.trim() || `${b.title} ${b.author} ${b.category} ${b.description}`.includes(q.trim()))
        .sort((a, b) => b.createdAt - a.createdAt),
    [books, me, type, country, city, category, grade, q],
  );

  const reset = () => {
    setQ('');
    setType('');
    setCountry('');
    setCity('');
    setCategory('');
    setGrade('');
  };

  const cities = country ? (CITIES[country] ?? []) : Object.values(CITIES).flat();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="البحث عن كتب" />
      <FlatList
        data={results}
        numColumns={2}
        keyExtractor={(b) => b.id}
        contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 30 }}
        columnWrapperStyle={{ gap: 12 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <Field icon="search" placeholder="ابحث بالعنوان أو المؤلف..." value={q} onChangeText={setQ} />
            <View style={{ flexDirection: ROW, gap: 8 }}>
              {TYPES.map((x) => (
                <Pressable
                  key={x.v}
                  onPress={() => setType(x.v)}
                  style={{
                    flex: 1,
                    height: 38,
                    borderRadius: 19,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: type === x.v ? C.primary : '#fff',
                    borderWidth: 1,
                    borderColor: type === x.v ? C.primary : C.border,
                  }}>
                  <T w="semi" size={13} color={type === x.v ? '#fff' : C.text}>
                    {x.t}
                  </T>
                </Pressable>
              ))}
            </View>

            <Pressable onPress={() => setShowFilters(!showFilters)} style={{ flexDirection: ROW, alignItems: 'center', justifyContent: 'space-between' }}>
              <T w="bold">الفلاتر</T>
              <Ionicons name={showFilters ? 'chevron-up' : 'chevron-down'} size={20} color={C.sub} />
            </Pressable>
            {showFilters && (
              <View style={{ gap: 10 }}>
                <Select label="البلد" value={country} allLabel="كل البلدان" options={COUNTRIES} onChange={(v) => { setCountry(v); setCity(''); }} />
                <Select label="المدينة" value={city} allLabel="كل المدن" options={cities} onChange={setCity} />
                <Select label="التصنيف" value={category} allLabel="كل التصنيفات" options={CATEGORIES} onChange={(v) => { setCategory(v); if (v !== SCHOOL_CATEGORY) setGrade(''); }} />
                {category === SCHOOL_CATEGORY && <Select label="الصف" value={grade} allLabel="كل الصفوف" options={GRADES} onChange={setGrade} />}
                <Button title="مسح الفلاتر" variant="soft" icon="refresh" onPress={reset} />
              </View>
            )}
            <T w="bold" size={15} style={{ marginTop: 4 }}>
              نتائج البحث ({results.length} كتاب)
            </T>
          </View>
        }
        ListEmptyComponent={<Empty icon="search-outline" text="لا توجد كتب مطابقة. جرّب تغيير الفلاتر." />}
        renderItem={({ item }) => (
          <View style={{ flex: 1, maxWidth: '50%' }}>
            <BookCard book={item} grid />
          </View>
        )}
      />
    </View>
  );
}
