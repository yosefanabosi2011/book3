import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { AuthHero } from '@/components/auth-hero';
import { Button, Field, T } from '@/components/ui';
import { C, ROW, START } from '@/constants/theme';
import { useApp } from '@/store/app-context';

export default function Login() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const submit = () => {
    if (!email.trim() || !password) return setError('أدخل البريد الإلكتروني وكلمة المرور');
    const err = login(email, password, remember);
    if (err) setError(err);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, backgroundColor: C.dark }}>
        <AuthHero />
        <View style={{ flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -28, padding: 24, gap: 14 }}>
          <View style={{ alignItems: START, gap: 2, marginBottom: 4 }}>
            <T w="bold" size={22}>
              مرحباً بك في كتابي 👋
            </T>
            <T color={C.sub}>سجّل دخولك للمتابعة</T>
          </View>

          <Field icon="mail" placeholder="البريد الإلكتروني" value={email} onChangeText={(t) => { setEmail(t); setError(''); }} autoCapitalize="none" keyboardType="email-address" />
          <Field icon="lock-closed" placeholder="كلمة المرور" value={password} onChangeText={(t) => { setPassword(t); setError(''); }} secureTextEntry />

          {!!error && (
            <T color={C.danger} size={13}>
              {error}
            </T>
          )}

          <View style={{ flexDirection: ROW, justifyContent: 'space-between', alignItems: 'center' }}>
            <Pressable onPress={() => setRemember(!remember)} style={{ flexDirection: ROW, alignItems: 'center', gap: 8 }}>
              <Ionicons name={remember ? 'checkbox' : 'square-outline'} size={22} color={C.primary} />
              <T size={13}>تذكرني</T>
            </Pressable>
            <Pressable onPress={() => Alert.alert('نسيت كلمة المرور؟', 'ستتوفر استعادة كلمة المرور عند ربط التطبيق بالخادم.')}>
              <T w="semi" size={13} color={C.primary}>
                نسيت كلمة المرور؟
              </T>
            </Pressable>
          </View>

          <Button title="تسجيل الدخول" onPress={submit} />

          <View style={{ flexDirection: ROW, alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
            <T color={C.sub}>أو</T>
            <View style={{ flex: 1, height: 1, backgroundColor: C.border }} />
          </View>

          <Button title="إنشاء حساب جديد" icon="person-add-outline" variant="outline" onPress={() => router.push('/register')} />

          <View style={{ backgroundColor: C.light, borderRadius: 14, padding: 12, marginTop: 4 }}>
            <T size={12} color={C.sub} style={{ textAlign: 'center' }}>
              حساب تجريبي: demo@kitabi.app · كلمة المرور 123456
            </T>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
