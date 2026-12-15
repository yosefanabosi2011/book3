import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from '@/components/ui';
import { C, FONT, ROW, START } from '@/constants/theme';

interface Props {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  /** adds an "all" option that maps to an empty string */
  allLabel?: string;
  /** lets the user type a value that is not in the list */
  allowCustom?: boolean;
  placeholder?: string;
}

export function Select({ label, value, options, onChange, allLabel, allowCustom, placeholder = 'اختر' }: Props) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const insets = useSafeAreaInsets();
  const data = allLabel ? ['', ...options] : options;

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    setCustom('');
  };

  return (
    <View style={{ gap: 4 }}>
      <T w="semi" size={12} color={C.sub} style={{ alignSelf: START }}>
        {label}
      </T>
      <Pressable onPress={() => setOpen(true)} style={[s.box, { flexDirection: ROW }]}>
        <T w="semi" style={{ flex: 1 }} color={value || allLabel ? C.text : '#9AA6A1'} numberOfLines={1}>
          {value || allLabel || placeholder}
        </T>
        <Ionicons name="chevron-down" size={18} color={C.sub} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.backdrop} onPress={() => setOpen(false)} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={[s.sheet, { paddingBottom: insets.bottom + 10 }]}>
            <T w="bold" size={16} style={{ textAlign: 'center', marginBottom: 8 }}>
              {label}
            </T>
            {allowCustom && (
              <View style={[s.customRow, { flexDirection: ROW }]}>
                <TextInput
                  value={custom}
                  onChangeText={setCustom}
                  placeholder="أو اكتب الاسم يدوياً"
                  placeholderTextColor="#9AA6A1"
                  style={s.customInput}
                />
                <Pressable
                  disabled={!custom.trim()}
                  onPress={() => pick(custom.trim())}
                  style={[s.addBtn, { opacity: custom.trim() ? 1 : 0.4 }]}>
                  <Ionicons name="checkmark" size={20} color="#fff" />
                </Pressable>
              </View>
            )}
            <FlatList
              data={data}
              keyExtractor={(i) => i || '__all'}
              style={{ maxHeight: 360 }}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const selected = item === value;
                return (
                  <Pressable onPress={() => pick(item)} style={[s.item, { flexDirection: ROW }, selected && { backgroundColor: C.light }]}>
                    <T w={selected ? 'bold' : 'regular'} style={{ flex: 1 }}>
                      {item || allLabel}
                    </T>
                    {selected && <Ionicons name="checkmark-circle" size={20} color={C.primary} />}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  box: {
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16 },
  item: { paddingVertical: 13, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center' },
  customRow: { gap: 8, marginBottom: 8, alignItems: 'center' },
  customInput: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    fontFamily: FONT.regular,
    fontSize: 14,
  },
  addBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
});
