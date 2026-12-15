import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { Select } from '@/components/select';
import { Button, Field, Header, T } from '@/components/ui';
import { CATEGORIES, CITIES, CONDITIONS, COUNTRIES, GRADES, SCHOOL_CATEGORY } from '@/constants/data';
import { C, ROW, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';
import type { ListingType } from '@/types';

const TYPES: { v: ListingType; t: string; d: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { v: 'exchange', t: 'تبادل', d: 'أريد كتاباً مقابله', icon: 'swap-horizontal' },
  { v: 'donate', t: 'تبرّع', d: 'أعطيه مجاناً', icon: 'gift' },
];

export default function AddBook() {
  const { me, addBook } = useApp();
  const [image, setImage] = useState<string | undefined>();
  const [country, setCountry] = useState(me?.country ?? 'الأردن');
  const [city, setCity] = useState(me?.city ?? '');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [grade, setGrade] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('ممتازة');
  const [type, setType] = useState<ListingType>('exchange');
  const [description, setDescription] = useState('');

  const pick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('الصلاحية مطلوبة', 'اسمح للتطبيق بالوصول إلى الصور لاختيار صورة الكتاب.');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, allowsEditing: true, aspect: [3, 4] });
    if (!res.canceled) setImage(res.assets[0].uri);
  };

  const publish = () => {
    if (!title.trim() || !category || !country || !city) return Alert.alert('بيانات ناقصة', 'أدخل عنوان الكتاب واختر التصنيف والبلد والمدينة.');
    if (category === SCHOOL_CATEGORY && !grade) return Alert.alert('بيانات ناقصة', 'اختر الصف للكتاب المدرسي.');
    addBook({ country, city, title: title.trim(), author: author.trim(), category, grade: category === SCHOOL_CATEGORY ? grade : '', condition, description: description.trim(), imageUri: image, type });
    setImage(undefined);
    setTitle('');
    setAuthor('');
    setGrade('');
    setCategory('');
    setDescription('');
    Alert.alert('تم نشر الكتاب ✅', 'سيظهر كتابك الآن للطلاب الآخرين.', [{ text: 'عرض كتبي', onPress: () => router.push('/my-books') }, { text: 'حسناً' }]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="إضافة كتاب جديد" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
          <Pressable
            onPress={pick}
            style={{ height: 170, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: '#C9D1CC', backgroundColor: '#EFEFEC', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', gap: 8 }}>
            {image ? (
              <Image source={{ uri: image }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            ) : (
              <>
                <Ionicons name="image" size={44} color="#2A6F86" />
                <T w="semi" style={{ textAlign: 'center' }}>
                  اضغط لاختيار صورة الكتاب
                </T>
                <T size={11} color={C.sub}>
                  (اختياري)
                </T>
              </>
            )}
          </Pressable>

          <T w="semi" size={12} color={C.sub} style={{ alignSelf: START }}>
            نوع العرض
          </T>
          <View style={{ flexDirection: ROW, gap: 10 }}>
            {TYPES.map((x) => {
              const on = type === x.v;
              return (
                <Pressable key={x.v} onPress={() => setType(x.v)} style={{ flex: 1, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: on ? C.primary : C.border, backgroundColor: on ? C.light : '#fff', alignItems: 'center', gap: 2 }}>
                  <Ionicons name={x.icon} size={22} color={on ? C.primary : C.sub} />
                  <T w="bold" color={on ? C.primary : C.text}>
                    {x.t}
                  </T>
                  <T size={11} color={C.sub}>
                    {x.d}
                  </T>
                </Pressable>
              );
            })}
          </View>

          <Field label="عنوان الكتاب" icon="book" placeholder="مثال: مئة عام من العزلة" value={title} onChangeText={setTitle} />
          <Field label="المؤلف (اختياري)" icon="person" placeholder="اسم المؤلف" value={author} onChangeText={setAuthor} />
          <Select label="التصنيف" value={category} options={CATEGORIES} onChange={setCategory} />
          {category === SCHOOL_CATEGORY && <Select label="الصف" value={grade} options={GRADES} onChange={setGrade} />}
          <Select label="البلد" value={country} options={COUNTRIES} onChange={(v) => { setCountry(v); setCity(''); }} />
          <Select label="المدينة" value={city} options={CITIES[country] ?? []} onChange={setCity} allowCustom />
          <Select label="حالة الكتاب" value={condition} options={CONDITIONS} onChange={setCondition} />
          <Field placeholder="وصف إضافي (اختياري)..." value={description} onChangeText={setDescription} multiline />
          <Button title="نشر الكتاب" icon="cloud-upload-outline" onPress={publish} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
