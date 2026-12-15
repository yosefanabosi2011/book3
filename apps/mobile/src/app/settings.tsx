import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';

import { Select } from '@/components/select';
import { Button, Field, Header } from '@/components/ui';
import { CITIES, COUNTRIES } from '@/constants/data';
import { C } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Settings() {
  const { me, updateProfile } = useApp();
  const [name, setName] = useState(me?.name ?? '');
  const [country, setCountry] = useState(me?.country ?? '');
  const [city, setCity] = useState(me?.city ?? '');

  const save = () => {
    if (!name.trim() || !country || !city) return Alert.alert('بيانات ناقصة', 'أكمل جميع الحقول.');
    updateProfile({ name: name.trim(), country, city });
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header title="الإعدادات" back />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Field label="الاسم" icon="person" value={name} onChangeText={setName} />
        <Select label="البلد" value={country} options={COUNTRIES} onChange={(v) => { setCountry(v); setCity(''); }} />
        <Select label="المدينة" value={city} options={CITIES[country] ?? []} onChange={setCity} allowCustom />
        <Button title="حفظ التغييرات" onPress={save} />
      </ScrollView>
    </View>
  );
}
