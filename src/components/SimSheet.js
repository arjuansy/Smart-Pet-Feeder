// Panel simulasi untuk menguji alur tanpa perangkat: offline, tangki kosong, percepat jam jadwal.
import React from 'react';
import { Switch, View } from 'react-native';
import { Sheet, D, Btn } from './ui';
import { useApp, useClock } from '../store';
import { hms } from '../logic';

const Row = ({ label, value, onChange }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 6 }}>
    <D style={{ fontSize: 14, fontWeight: '800', flex: 1 }}>{label}</D>
    <Switch value={value} onValueChange={onChange} />
  </View>
);

export default function SimSheet({ visible, onClose }) {
  const A = useApp();
  const { S } = A;
  const d = useClock();
  return (
    <Sheet visible={visible} onClose={onClose}>
      <D style={{ fontSize: 18, fontWeight: '900' }}>🧪 Mode simulasi</D>
      <D style={{ fontSize: 12, color: '#666', marginVertical: 8 }}>Untuk menguji alur tanpa perangkat ESP32. Hapus panel ini saat perangkat asli sudah tersambung.</D>
      <Row label="Perangkat offline (Wi-Fi putus)" value={!S.online} onChange={v => A.setOnline(!v)} />
      <Row label="Tangki air kosong" value={S.tankEmpty} onChange={A.setTankEmpty} />
      <D style={{ fontSize: 13, fontWeight: '800', marginTop: 10 }}>🕒 Jam RTC: {hms(d)}</D>
      <View style={{ gap: 8, marginTop: 10 }}>
        <Btn kind="yl" onPress={A.jump}>⏩ Lompat ke jadwal berikutnya</Btn>
        <Btn kind="rd" onPress={A.realTime}>🕒 Pakai jam asli</Btn>
        <Btn kind="rd" onPress={A.resetAll}>↺ Reset data contoh</Btn>
        <Btn kind="dk" onPress={onClose}>Tutup</Btn>
      </View>
    </Sheet>
  );
}
