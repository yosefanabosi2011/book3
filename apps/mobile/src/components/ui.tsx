import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BACK_ICON, C, FONT, ROW, SHADOW, START } from '@/constants/theme';

type Weight = 'regular' | 'semi' | 'bold';

export function T({
  w = 'regular',
  size = 14,
  color = C.text,
  style,
  ...rest
}: TextProps & { w?: Weight; size?: number; color?: string }) {
  return (
    <Text
      {...rest}
      style={[{ fontFamily: FONT[w], fontSize: size, color, writingDirection: 'rtl' } as TextStyle, style]}
    />
  );
}

export function Button({
  title,
  onPress,
  icon,
  variant = 'primary',
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'outline' | 'danger' | 'soft';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = variant === 'primary' ? C.primary : variant === 'danger' ? C.danger : variant === 'soft' ? C.light : 'transparent';
  const fg = variant === 'outline' ? C.primary : variant === 'soft' ? C.primary : '#fff';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: C.primary },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: ROW, alignItems: 'center', gap: 8 }}>
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <T w="bold" size={15} color={fg}>
            {title}
          </T>
        </View>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  icon,
  ...rest
}: TextInputProps & { label?: string; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={{ gap: 4 }}>
      {label && (
        <T w="semi" size={12} color={C.sub} style={{ alignSelf: START }}>
          {label}
        </T>
      )}
      <View style={[s.field, { flexDirection: ROW }]}>
        {icon && (
          <View style={s.fieldIcon}>
            <Ionicons name={icon} size={18} color={C.primary} />
          </View>
        )}
        <TextInput
          placeholderTextColor="#9AA6A1"
          {...rest}
          style={[s.input, rest.multiline && { height: 90, textAlignVertical: 'top', paddingTop: 10 }]}
        />
      </View>
    </View>
  );
}

export function Badge({ text, color = C.accent, bg }: { text: string; color?: string; bg?: string }) {
  return (
    <View style={[s.badge, { backgroundColor: bg ?? color }]}>
      <T w="semi" size={11} color={bg ? color : '#fff'}>
        {text}
      </T>
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

/** Green header bar like the title bar in the design. */
export function Header({
  title,
  back,
  right,
}: {
  title: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 10, flexDirection: ROW }]}>
      {back ? (
        <Pressable onPress={() => router.back()} hitSlop={12} style={s.headerBtn}>
          <Ionicons name={BACK_ICON} size={22} color="#fff" />
        </Pressable>
      ) : (
        <View style={{ width: 36 }} />
      )}
      <T w="bold" size={18} color="#fff" style={{ flex: 1, textAlign: 'center' }}>
        {title}
      </T>
      <View style={{ width: 36, alignItems: 'center' }}>{right}</View>
    </View>
  );
}

export function Empty({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ alignItems: 'center', padding: 40, gap: 10 }}>
      <Ionicons name={icon} size={46} color="#B7C4BE" />
      <T color={C.sub} style={{ textAlign: 'center' }}>
        {text}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  btn: { height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  field: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  fieldIcon: { width: 46, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEF0ED' },
  input: { flex: 1, height: 48, paddingHorizontal: 14, fontFamily: FONT.regular, fontSize: 15, color: C.text },
  badge: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start' },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, ...SHADOW },
  header: {
    backgroundColor: C.dark,
    paddingHorizontal: 14,
    paddingBottom: 14,
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
