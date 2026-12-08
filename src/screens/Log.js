import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useApp } from '../store';
import { Screen, T, D, Card, IconBtn, st } from '../components/ui';
import SimSheet from '../components/SimSheet';

export default function Log({ go }) {
  const { cur: p } = useApp();
  const [sim, setSim] = useState(false);
  return (
    <Screen theme="log" go={go} right={<IconBtn onPress={() => setSim(true)} label="Simulasi">⚙️</IconBtn>}>
      <T style={st.h1}>Log</T>
      <T style={st.sub}>Riwayat & notifikasi {p.name}</T>
      <Card style={{ backgroundColor: '#fff4d6' }}>
        <Text style={{ fontSize: 12, fontWeight: '700', color: '#6b4a00', lineHeight: 17 }}>
          ⚠️ Contoh peringatan: bobot mangkuk tidak berkurang selama 12 jam — indikasi nafsu makan menurun.
        </Text>
      </Card>
      {p.logs.map((l, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 16, padding: 12, marginTop: 8 }}>
          <Text style={{ fontSize: 22 }}>{l.i}</Text>
          <View style={{ flex: 1 }}>
            <D style={{ fontSize: 13, fontWeight: '900' }}>{l.t}</D>
            <D style={{ fontSize: 11, color: '#777' }}>{l.d}</D>
          </View>
          <D style={{ fontSize: 11, color: '#777' }}>{l.w}</D>
        </View>
      ))}
      {p.logs.length === 0 && <T style={{ marginTop: 14, fontWeight: '700' }}>Belum ada aktivitas untuk {p.name}.</T>}
      <SimSheet visible={sim} onClose={() => setSim(false)} />
    </Screen>
  );
}
