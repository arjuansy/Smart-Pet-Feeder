import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp, OFF_MSG } from '../store';
import { Screen, T, D, Card, Stats, Btn, st } from '../components/ui';
import RunSheet, { reduceRun } from '../components/RunSheet';
import { tankPct } from '../logic';

export default function Water({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [run, setRun] = useState(null);
  const tv = tankPct(S, p);

  const start = async () => {
    if (A.busy()) return;
    if (!S.online) { A.toast(OFF_MSG); return; }
    setRun({ steps: [], bw: p.bw, s: 0, fin: false });
    await A.pump(ev => setRun(r => (r ? reduceRun(r, ev) : r)));
    setRun(r => (r ? { ...r, fin: true } : r));
  };

  return (
    <Screen theme="water" go={go}>
      <T style={st.h1}>Air</T>
      <T style={st.sub}>💧 Pompa 5 V · sensor non-kontak XKC-Y25-V</T>
      <View style={{ width: 120, height: 160, borderWidth: 4, borderColor: 'rgba(255,255,255,0.9)', borderRadius: 18, alignSelf: 'center', marginVertical: 12, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.2)' }}>
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${tv}%`, backgroundColor: 'rgba(255,255,255,0.85)' }} />
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 30, fontWeight: '900', color: '#0d6b80' }}>{tv}%</Text>
        </View>
      </View>
      <T style={[st.sub, { textAlign: 'center' }]}>tangki {p.name} (2–3 L)</T>
      <Card>
        <D style={{ fontSize: 15, fontWeight: '900' }}>Detail</D>
        <Stats items={[[`${p.bw}%`, 'Mangkuk'], [tv ? 'Terisi' : 'Kosong', 'Tangki'], ['80%', 'Batas atas'], ['15 dtk', 'Batas pompa']]} />
        <D style={{ fontSize: 12, color: '#666', marginVertical: 10, lineHeight: 17 }}>
          Mangkuk diisi otomatis saat air surut. Jika tangki kosong, pompa <D style={{ fontWeight: '900' }}>tidak dinyalakan</D> (anti dry-run).
        </D>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn kind="rd" style={{ flex: 1 }} onPress={() => go('log')}>Riwayat</Btn>
          <Btn kind="dk" style={{ flex: 1 }} onPress={start}>Isi Air</Btn>
        </View>
      </Card>
      <RunSheet run={run} kind="water" pet={p} onClose={() => setRun(null)} />
    </Screen>
  );
}
