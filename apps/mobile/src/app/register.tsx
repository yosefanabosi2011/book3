import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { AuthHero } from '@/components/auth-hero';
import { Select } from '@/components/select';
import { Button, Field, T } from '@/components/ui';
import { CITIES, COUNTRIES } from '@/constants/data';
import { C, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Register() {
  const { register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('الأردن');
  const [city, setCity] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!name.trim() || !email.trim() || !password || !city) return setError('أكمل جميع الحقول');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('البريد الإلكتروني غير صالح');
    if (password.length < 6) return setError('كلمة المرور يجب ألا تقل عن 6 أحرف');
    const err = register({ name, email, password, country, city });
    if (err) setError(err);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, backgroundColor: C.dark }}>
        <AuthHero compact />
        <View style={{ flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, padding: 24, gap: 12 }}>
          <T w="bold" size={21} style={{ alignSelf: START }}>
            إنشاء حساب جديد
          </T>
          <Field icon="person" placeholder="الاسم الكامل" value={name} onChangeText={setName} />
          <Field icon="mail" placeholder="البريد الإلكتروني" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <Field icon="lock-closed" placeholder="كلمة المرور (6 أحرف على الأقل)" value={password} onChangeText={setPassword} secureTextEntry />
          <Select label="البلد" value={country} options={COUNTRIES} onChange={(v) => { setCountry(v); setCity(''); }} />
          <Select label="المدينة" value={city} options={CITIES[country] ?? []} onChange={setCity} allowCustom />
          {!!error && (
            <T color={C.danger} size={13}>
              {error}
            </T>
          )}
          <Button title="إنشاء الحساب" onPress={submit} />
          <Button title="لدي حساب بالفعل" variant="soft" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
