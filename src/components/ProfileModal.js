// Form profil hewan: nama, jenis, ras (ikon), porsi per sesi, target harian, hapus hewan.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Sheet, D, Btn, Label, Chips, Stepper } from './ui';
import PetFace from './PetFace';
import { useApp } from '../store';
import { BREEDS } from '../data';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export default function ProfileModal({ visible, onClose }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [f, setF] = useState(null);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    if (visible) { setF({ name: p.name, type: p.type, breed: p.breed, port: p.port, goal: p.goal }); setConfirm(false); }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!f) return null;
  const set = patch => setF(x => ({ ...x, ...patch }));

  return (
    <Sheet visible={visible} onClose={onClose}>
      {confirm ? (
        <View>
          <D style={{ fontSize: 18, fontWeight: '900', marginBottom: 8 }}>Hapus {p.name}?</D>
          <D style={{ fontSize: 13, marginBottom: 14 }}>Data, jadwal, dan aksesori hewan ini akan hilang.</D>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn kind="rd" style={{ flex: 1 }} onPress={() => setConfirm(false)}>Batal</Btn>
            <Btn kind="dk" style={{ flex: 1 }} onPress={() => { A.delPet(); onClose(); }}>Ya, hapus</Btn>
          </View>
        </View>
      ) : (
        <View>
          <D style={{ fontSize: 18, fontWeight: '900', marginBottom: 4 }}>Profil hewan</D>
          <View style={{ alignItems: 'center' }}><PetFace type={f.type} breed={f.breed} size={84} eq={p.eq} /></View>

          <Label>Nama hewan</Label>
          <TextInput
            value={f.name} onChangeText={name => set({ name })} maxLength={14} placeholder="Nama hewan"
            style={{ borderWidth: 2, borderColor: '#eee', borderRadius: 12, padding: 11, fontSize: 15, fontWeight: '800', color: '#111' }}
          />

          <Label>Jenis hewan</Label>
          <Chips items={[['cat', '🐱 Kucing'], ['dog', '🐶 Anjing']]} value={f.type} onChange={type => set({ type, breed: 'kampung' })} />

          <Label>Ras / pilihan ikon</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {BREEDS[f.type].map(b => (
              <Pressable
                key={b.id} onPress={() => set({ breed: b.id })}
                style={{ width: '31.5%', alignItems: 'center', padding: 6, borderRadius: 14, borderWidth: 2, borderColor: f.breed === b.id ? '#111' : '#eee', backgroundColor: f.breed === b.id ? '#f4f4ea' : '#fff' }}
              >
                <PetFace type={f.type} breed={b.id} size={40} />
                <D style={{ fontSize: 10, fontWeight: '800', textAlign: 'center' }}>{b.label}</D>
              </Pressable>
            ))}
          </View>

          <Label>Porsi per sesi makan</Label>
          <Stepper value={`${f.port} g`} onMinus={() => set({ port: clamp(f.port - 5, 10, 200) })} onPlus={() => set({ port: clamp(f.port + 5, 10, 200) })} />
          <Label>Target pakan harian</Label>
          <Stepper value={`${f.goal} g`} onMinus={() => set({ goal: clamp(f.goal - 10, 50, 600) })} onPlus={() => set({ goal: clamp(f.goal + 10, 50, 600) })} />

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            <Btn kind="rd" style={{ flex: 1 }} onPress={onClose}>Batal</Btn>
            <Btn kind="dk" style={{ flex: 1 }} onPress={() => { A.saveProfile(f); onClose(); }}>Simpan</Btn>
          </View>
          {S.pets.length > 1 && <Btn kind="rd" style={{ marginTop: 8 }} onPress={() => setConfirm(true)}>🗑️ Hapus hewan ini</Btn>}
        </View>
      )}
    </Sheet>
  );
}
