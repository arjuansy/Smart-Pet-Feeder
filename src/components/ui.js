// Komponen dasar yang dipakai semua layar.
import React, { createContext, useContext } from 'react';
import { View, Text, Pressable, ScrollView, Modal, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEMES } from '../data';
import { useApp } from '../store';

export const ThemeCtx = createContext(THEMES.home);

// Teks bertema (warna ikut tema layar) dan teks gelap untuk kartu putih
export const T = ({ style, ...p }) => { const th = useContext(ThemeCtx); return <Text {...p} style={[{ color: th.fg }, style]} />; };
export const D = ({ style, ...p }) => <Text {...p} style={[{ color: '#222' }, style]} />;

export const Chip = ({ children, dark, style }) => (
  <View style={[st.chip, dark && { backgroundColor: '#2b2b2b' }, style]}>
    <Text style={[st.chipT, dark && { color: '#fff' }]}>{children}</Text>
  </View>
);

export const IconBtn = ({ children, onPress, label }) => (
  <Pressable onPress={onPress} accessibilityLabel={label} style={st.ib}>
    <Text style={{ fontSize: 17 }}>{children}</Text>
  </Pressable>
);

const KINDS = {
  dk: ['#111111', '#ffffff'], yl: ['#ffd23f', '#3b2a00'], rd: ['#fff0ea', '#e0431a'],
  wh: ['#ffffff', '#222222'], sf: ['rgba(255,255,255,0.6)', null],
};
export function Btn({ kind = 'dk', children, onPress, disabled, style, small }) {
  const th = useContext(ThemeCtx);
  const [bg, fg] = KINDS[kind];
  return (
    <Pressable
      onPress={onPress} disabled={disabled}
      style={({ pressed }) => [st.btn, { backgroundColor: disabled ? '#eeeeee' : bg, opacity: pressed ? 0.8 : 1 }, small && { paddingVertical: 9 }, style]}
    >
      <Text style={[st.btnT, { color: disabled ? '#888888' : fg || th.fg }, small && { fontSize: 12 }]}>{children}</Text>
    </Pressable>
  );
}

export const Card = ({ children, style }) => <View style={[st.card, style]}>{children}</View>;

export const Bar = ({ pct, color, style }) => (
  <View style={[st.bar, style]}>
    <View style={[st.barI, { width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: color || '#f2a20a' }]} />
  </View>
);

export const Stats = ({ items }) => (
  <View style={st.stats}>
    {items.map(([v, l], i) => (
      <View key={i} style={st.stat}>
        <Text style={st.statV}>{v}</Text>
        <Text style={st.statL}>{l}</Text>
      </View>
    ))}
  </View>
);

export const Stepper = ({ value, onMinus, onPlus }) => (
  <View style={st.stepper}>
    <Pressable onPress={onMinus} style={st.stepB}><Text style={st.stepT}>−</Text></Pressable>
    <Text style={{ fontWeight: '800', fontSize: 15, color: '#222' }}>{value}</Text>
    <Pressable onPress={onPlus} style={st.stepB}><Text style={st.stepT}>＋</Text></Pressable>
  </View>
);

export const Chips = ({ items, value, onChange }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
    {items.map(([k, label]) => (
      <Pressable key={k} onPress={() => onChange(k)} style={[st.cp, value === k && st.cpOn]}>
        <Text style={[st.cpT, value === k && { color: '#fff' }]}>{label}</Text>
      </Pressable>
    ))}
  </View>
);

export const Label = ({ children }) => <Text style={st.label}>{children}</Text>;

// Bottom sheet
export function Sheet({ visible, onClose, children }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={st.ov} onPress={onClose}>
          <Pressable style={st.box} onPress={() => {}}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// Kerangka layar: gradien tema + header status (online, koin, streak) + konten
export function Screen({ theme, go, back, right, children }) {
  const th = THEMES[theme];
  const { S } = useApp();
  const ins = useSafeAreaInsets();
  return (
    <ThemeCtx.Provider value={th}>
      <LinearGradient colors={th.bg} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingTop: ins.top + 8, paddingHorizontal: 16, paddingBottom: 110 + ins.bottom }}
          showsVerticalScrollIndicator={false}
        >
          <View style={st.row}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexShrink: 1 }}>
              {back && <IconBtn onPress={() => go('home')} label="Kembali">‹</IconBtn>}
              <Chip dark={!S.online}>{S.online ? '🟢 Online' : '⚫ Offline'}</Chip>
              <Chip>🪙 {S.coins}</Chip>
              <Chip>🔥 {S.streak}</Chip>
            </View>
            <View style={{ flexDirection: 'row', gap: 6 }}>{right}</View>
          </View>
          {!S.online && (
            <View style={st.ban}>
              <Text style={st.banT}>📴 Offline — jadwal tetap jalan lewat RTC DS3231, data disinkron saat Wi-Fi pulih.</Text>
            </View>
          )}
          {children}
        </ScrollView>
      </LinearGradient>
    </ThemeCtx.Provider>
  );
}

export const st = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  chip: { backgroundColor: 'rgba(255,255,255,0.65)', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 20 },
  chipT: { fontSize: 11, fontWeight: '800', color: '#1d2a14' },
  ib: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  btn: { borderRadius: 14, paddingVertical: 13, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  btnT: { fontSize: 13, fontWeight: '900' },
  card: { backgroundColor: '#fff', borderRadius: 22, padding: 14, marginTop: 12 },
  bar: { height: 12, borderRadius: 9, backgroundColor: '#eee7bd', overflow: 'hidden', marginTop: 6 },
  barI: { height: '100%', borderRadius: 9 },
  stats: { flexDirection: 'row', gap: 7, marginTop: 12 },
  stat: { flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 9, paddingHorizontal: 2, alignItems: 'center' },
  statV: { fontSize: 15, fontWeight: '900', color: '#1a1a1a' },
  statL: { fontSize: 9, fontWeight: '700', color: '#777', textAlign: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 2, borderColor: '#eee', borderRadius: 12, padding: 6, paddingHorizontal: 10 },
  stepB: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#ffd23f', alignItems: 'center', justifyContent: 'center' },
  stepT: { fontSize: 18, fontWeight: '900', color: '#3b2a00' },
  cp: { borderWidth: 2, borderColor: '#eee', backgroundColor: '#fff', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
  cpOn: { backgroundColor: '#222', borderColor: '#222' },
  cpT: { fontSize: 12, fontWeight: '800', color: '#111' },
  label: { fontSize: 12, fontWeight: '800', color: '#555', marginTop: 12, marginBottom: 5 },
  ov: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  box: { backgroundColor: '#fff', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 30, maxHeight: '88%' },
  ban: { backgroundColor: '#2b2b2b', borderRadius: 12, padding: 10, marginTop: 8 },
  banT: { color: '#fff', fontSize: 11, fontWeight: '700' },
  h1: { fontSize: 38, fontWeight: '900', letterSpacing: -1, marginTop: 8 },
  sub: { fontSize: 12, fontWeight: '800', opacity: 0.9 },
});
