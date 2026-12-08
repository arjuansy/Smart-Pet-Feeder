import React, { useEffect, useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { useApp, useClock } from '../store';
import { Screen, T, D, Chip, Btn, Sheet, Stepper, Label, Chips, st } from '../components/ui';
import SimSheet from '../components/SimSheet';
import { dayKey, hms, pad, REPS } from '../logic';

function AddSheet({ visible, onClose, defG }) {
  const A = useApp();
  const [h, setH] = useState(21);
  const [m, setM] = useState(0);
  const [g, setG] = useState(defG);
  const [rep, setRep] = useState('Harian');
  useEffect(() => { if (visible) setG(defG); }, [visible, defG]);
  return (
    <Sheet visible={visible} onClose={onClose}>
      <D style={{ fontSize: 18, fontWeight: '900' }}>Jadwal baru</D>
      <Label>Jam makan</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Stepper value={pad(h)} onMinus={() => setH((h + 23) % 24)} onPlus={() => setH((h + 1) % 24)} /></View>
        <View style={{ flex: 1 }}><Stepper value={pad(m)} onMinus={() => setM((m + 55) % 60)} onPlus={() => setM((m + 5) % 60)} /></View>
      </View>
      <Label>Target porsi</Label>
      <Stepper value={`${g} g`} onMinus={() => setG(Math.max(10, g - 5))} onPlus={() => setG(Math.min(200, g + 5))} />
      <Label>Ulangi</Label>
      <Chips items={REPS.map(r => [r, r])} value={rep} onChange={setRep} />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
        <Btn kind="rd" style={{ flex: 1 }} onPress={onClose}>Batal</Btn>
        <Btn kind="dk" style={{ flex: 1 }} onPress={() => { A.addSched(`${pad(h)}:${pad(m)}`, g, rep); onClose(); }}>Simpan</Btn>
      </View>
    </Sheet>
  );
}

export default function Schedule({ go }) {
  const A = useApp();
  const { cur: p } = A;
  const d = useClock();
  const [add, setAdd] = useState(false);
  const [sim, setSim] = useState(false);
  const td = dayKey(d);
  return (
    <Screen theme="sched" go={go}>
      <T style={st.h1}>Jadwal</T>
      <T style={st.sub}>Jadwal {p.name} · tersimpan di RTC, jalan tanpa internet</T>
      <View style={{ alignSelf: 'flex-start', marginTop: 8 }}><Chip>🕒 Jam RTC {hms(d)}</Chip></View>

      {p.sched.map((s, i) => (
        <View key={`${s.t}-${i}`} style={ss.item}>
          <Text style={{ fontSize: 22 }}>⏰</Text>
          <View style={{ flex: 1 }}>
            <D style={{ fontSize: 14, fontWeight: '900' }}>{s.t}</D>
            <D style={{ fontSize: 11, color: '#777' }}>{s.g} g · {s.rep || 'Harian'}{s.d === td ? ' · ✅ sudah jalan' : ''}</D>
          </View>
          <Pressable onPress={() => A.delSched(i)} hitSlop={10} accessibilityLabel="Hapus jadwal"><Text style={{ color: '#999', fontSize: 16 }}>✕</Text></Pressable>
          <Switch value={s.on} onValueChange={() => A.toggleSched(i)} />
        </View>
      ))}
      {p.sched.length === 0 && <T style={{ marginTop: 14, fontWeight: '700' }}>Belum ada jadwal. Tambahkan jam makan pertama {p.name}.</T>}

      <Btn kind="dk" style={{ marginTop: 14 }} onPress={() => setAdd(true)}>＋ Tambah Jadwal</Btn>
      <T style={{ marginTop: 10, fontSize: 12, fontWeight: '600' }}>
        Pakan keluar otomatis saat jam tiba, walau Wi-Fi putus. Syarat: mangkuk di bawah 150 g dan stok hopper masih ada.
      </T>
      <Btn kind="sf" small style={{ marginTop: 12 }} onPress={() => setSim(true)}>🧪 Simulasi jam & koneksi</Btn>

      <AddSheet visible={add} onClose={() => setAdd(false)} defG={p.port} />
      <SimSheet visible={sim} onClose={() => setSim(false)} />
    </Screen>
  );
}

const ss = {
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12, marginTop: 8 },
};
