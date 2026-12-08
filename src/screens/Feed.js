import React, { useState } from 'react';
import { View } from 'react-native';
import { useApp, OFF_MSG } from '../store';
import { Screen, T, D, Card, Stats, Btn, st } from '../components/ui';
import RunSheet, { reduceRun } from '../components/RunSheet';

export default function Feed({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [run, setRun] = useState(null);

  const start = async () => {
    if (A.busy()) return;
    if (!S.online) { A.toast(OFF_MSG); return; }
    setRun({ steps: [], g: 0, target: p.port, done: null, fin: false });
    await A.feedManual(ev => setRun(r => (r ? reduceRun(r, ev) : r)));
    setRun(r => (r ? { ...r, fin: true } : r));
  };

  return (
    <Screen theme="feed" go={go}>
      <T style={[st.h1, { color: '#ffd23f' }]}>Pakan</T>
      <T style={st.sub}>⚖️ Load cell + HX711 · Hopper 3–4 L</T>
      <T style={{ fontSize: 60, fontWeight: '900', textAlign: 'center', marginTop: 14 }}>{p.bowl} g</T>
      <T style={[st.sub, { textAlign: 'center' }]}>bobot di mangkuk {p.name}</T>
      <Card>
        <D style={{ fontSize: 15, fontWeight: '900' }}>Detail</D>
        <Stats items={[[`${p.hopper}%`, 'Stok hopper'], [`${p.port} g`, 'Target porsi'], ['150 g', 'Batas aman'], [`${p.today} g`, 'Hari ini']]} />
        <D style={{ fontSize: 12, color: '#666', marginVertical: 10, lineHeight: 17 }}>
          Servo hanya berputar jika sisa pakan di mangkuk <D style={{ fontWeight: '900' }}>di bawah 150 g</D>, lalu berhenti saat berat naik sesuai target porsi.
        </D>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn kind="rd" style={{ flex: 1 }} onPress={() => go('sched')}>Jadwal</Btn>
          <Btn kind="dk" style={{ flex: 1 }} onPress={start}>Beri Makan</Btn>
        </View>
      </Card>
      <RunSheet run={run} kind="feed" pet={p} onClose={() => setRun(null)} />
    </Screen>
  );
}
