import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useApp, useClock } from '../store';
import { Screen, T, D, Card, Bar, Stats, Btn, IconBtn, st } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import PetFace from '../components/PetFace';
import Hearts from '../components/Hearts';
import ProfileModal from '../components/ProfileModal';
import { MISSIONS, MAX_PETS, breedOf } from '../data';
import { moodOf, nextTxt, tankPct } from '../logic';

const WK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const PAST = ['✅', '❌', '✅', '✅', '✅', '✅', '✅']; // contoh riwayat; ganti dengan data nyata

export default function Home({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const d = useClock();
  const [prof, setProf] = useState(false);
  const [love, setLove] = useState(0);
  const [burst, setBurst] = useState(0);
  const [wig, setWig] = useState(0);
  const tm = useRef(null);

  const mood = love > Date.now() ? 'love' : moodOf(p);
  const pct = Math.min(100, Math.round((p.today / p.goal) * 100));
  const ti = (d.getDay() + 6) % 7;
  const n = p.name;
  const bubble = {
    love: `Aww, ${n} senang disayang! 💕`,
    hungry: `Mangkuk hampir kosong, ${n} lapar! 😿`,
    thirsty: `Air ${n} hampir habis, haus nih! 💧`,
    happy: `Perut ${n} kenyang 😸`,
  }[mood];

  const onPat = () => {
    A.pat(); setLove(Date.now() + 4000); setBurst(b => b + 1); setWig(w => w + 1);
    clearTimeout(tm.current); tm.current = setTimeout(() => setLove(0), 4100);
  };
  const onAdd = () => { if (A.addPet()) setProf(true); };

  return (
    <Screen
      theme="home" go={go}
      right={<><IconBtn onPress={() => setProf(true)} label="Profil">👤</IconBtn><IconBtn onPress={() => go('log')} label="Notifikasi">🔔</IconBtn></>}
    >
      {/* pemilih hewan */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 8 }}>
        {S.pets.map((q, i) => (
          <Pressable key={q.id} onPress={() => A.switchPet(i)} style={[hs.pb, i === S.pi && hs.pbOn]}>
            <PetFace type={q.type} breed={q.breed} size={30} eq={q.eq} />
            <View>
              <Text style={hs.pbN}>{q.name}</Text>
              <Text style={hs.pbS}>{Math.min(100, Math.round((q.today / q.goal) * 100))}%</Text>
            </View>
          </Pressable>
        ))}
        {S.pets.length < MAX_PETS && (
          <Pressable onPress={onAdd} style={[hs.pb, { paddingHorizontal: 16 }]} accessibilityLabel="Tambah hewan">
            <Text style={{ fontSize: 16, color: '#22420f' }}>＋</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={{ marginTop: 6 }}>
        <PetAvatar pet={p} mood={mood} onPress={onPat} wig={wig} />
        <Hearts burst={burst} />
      </View>
      <T style={{ textAlign: 'center', fontWeight: '900', fontSize: 15, marginTop: 8 }}>{n} · {breedOf(p.type, p.breed).label}</T>
      <View style={hs.bubble}><Text style={hs.bubbleT}>{bubble}</Text></View>

      <Card style={{ marginTop: 0 }}>
        <View style={st.row}><D style={hs.h3}>Porsi hari ini</D><D style={{ fontWeight: '900' }}>{pct}%</D></View>
        <Bar pct={pct} />
        <D style={hs.small}>{p.today} dari {p.goal} g · {p.sched.filter(s => s.on).length} sesi terjadwal</D>
        <D style={hs.small}>⏰ Makan berikutnya: <D style={{ fontWeight: '900' }}>{nextTxt(p, d)}</D></D>
        <View style={{ flexDirection: 'row', gap: 4, marginTop: 8 }}>
          {WK.map((w, i) => (
            <View key={w} style={[hs.day, i === ti && hs.dayNow]}>
              <D style={{ fontSize: 10, fontWeight: '800' }}>{w}</D>
              <D style={{ fontSize: 10, fontWeight: '800' }}>{i < ti ? PAST[i] : i === ti ? '⏳' : '·'}</D>
            </View>
          ))}
        </View>
      </Card>

      <Stats items={[[`${p.hopper}%`, 'Stok pakan'], [`${p.bowl} g`, 'Mangkuk'], [`${tankPct(S, p)}%`, 'Tangki air'], [`${p.bw}%`, 'Air mangkuk']]} />

      <View style={hs.acts}>
        <Btn kind="dk" style={{ flex: 1 }} onPress={() => go('feed')}>🍖 Beri Makan</Btn>
        <Btn kind="yl" style={{ flex: 1 }} onPress={() => go('water')}>💧 Isi Air</Btn>
      </View>
      <View style={hs.acts}>
        <Btn kind="sf" style={{ flex: 1 }} onPress={() => go('card')}>🃏 Kartu</Btn>
        <Btn kind="sf" style={{ flex: 1 }} onPress={() => go('week')}>📊 Laporan</Btn>
        <Btn kind="sf" style={{ flex: 1 }} onPress={() => go('shop')}>🛍️ Toko</Btn>
      </View>

      <Card>
        <View style={st.row}><D style={hs.h3}>Misi hari ini</D><D style={{ fontWeight: '900' }}>🪙 {S.coins}</D></View>
        {MISSIONS.map(m => {
          const [v, g] = m.v(p);
          const ok = v >= g;
          return (
            <View key={m.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <D style={{ fontSize: 12, fontWeight: '800' }}>{m.t}</D>
                <Bar pct={Math.min(100, (v / g) * 100)} />
                <D style={{ fontSize: 10, color: '#777', fontWeight: '700' }}>{Math.min(v, g)}/{g}{m.u}</D>
              </View>
              {p.claimed[m.k]
                ? <Text style={{ fontSize: 22, width: 64, textAlign: 'center' }}>✅</Text>
                : <Btn kind="yl" small disabled={!ok} style={{ width: 64 }} onPress={() => A.claim(m.k)}>+50 🪙</Btn>}
            </View>
          );
        })}
      </Card>

      <ProfileModal visible={prof} onClose={() => setProf(false)} />
    </Screen>
  );
}

const hs = {
  pb: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 2, borderColor: 'transparent', borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.55)', paddingVertical: 3, paddingLeft: 4, paddingRight: 10 },
  pbOn: { backgroundColor: '#fff', borderColor: '#22420f' },
  pbN: { fontSize: 12, fontWeight: '800', color: '#22420f' },
  pbS: { fontSize: 9, fontWeight: '700', color: '#5b6b52' },
  bubble: { alignSelf: 'center', backgroundColor: '#fff', borderRadius: 14, paddingVertical: 7, paddingHorizontal: 12, marginTop: 6, marginBottom: 10, maxWidth: '92%' },
  bubbleT: { color: '#22420f', fontSize: 12, fontWeight: '800', textAlign: 'center' },
  h3: { fontSize: 15, fontWeight: '900' },
  small: { fontSize: 12, color: '#555', marginTop: 6, lineHeight: 17 },
  day: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 10, backgroundColor: '#f4f4ec' },
  dayNow: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#3b82f6' },
  acts: { flexDirection: 'row', gap: 8, marginTop: 12 },
};
