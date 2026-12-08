import React, { useRef, useState } from 'react';
import { Animated, Pressable, Share, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../store';
import { Screen, T, D, Bar, Btn, st } from '../components/ui';
import PetFace from '../components/PetFace';
import { breedOf, TYPES, BG } from '../data';
import { badges, cardStats, lvl, moodOf } from '../logic';

export default function CardScreen({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [flip, setFlip] = useState(false);
  const sx = useRef(new Animated.Value(1)).current;
  const L = lvl(S, p);
  const cat = p.type === 'cat';
  const b = breedOf(p.type, p.breed);
  const bg = BG[p.eq.bg];

  const onFlip = () => {
    Animated.timing(sx, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
      setFlip(f => !f);
      Animated.timing(sx, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  };
  const share = () => Share.share({ message: `🃏 ${p.name} (${b.label}) · Lv ${L.l} · streak ${S.streak} hari 🔥 #SmartPetFeeder` }).catch(() => {});

  const front = (
    <View>
      <View style={cs.ph}><D style={{ fontSize: 16, fontWeight: '900' }}>{p.name}</D><D style={{ fontSize: 12, fontWeight: '900', color: '#c0392b' }}>HP {50 + L.l * 10}</D></View>
      <LinearGradient colors={bg || ['rgba(255,255,255,0.7)', 'rgba(255,255,255,0.7)']} style={cs.frame}>
        <PetFace type={p.type} breed={p.breed} size={118} mood={moodOf(p)} eq={p.eq} />
      </LinearGradient>
      <D style={{ textAlign: 'center', fontSize: 10, fontWeight: '800', color: '#555' }}>{TYPES[p.type]} · {b.label}</D>
      <View style={[st.row, { marginTop: 6, marginBottom: 3 }]}>
        <D style={{ fontSize: 11, fontWeight: '900' }}>Lv {L.l}</D>
        <D style={{ fontSize: 11, fontWeight: '900' }}>{'★'.repeat(Math.min(5, 1 + Math.floor(S.streak / 2)))}</D>
      </View>
      <Bar pct={L.p} />
      {cardStats(S, p).map(([e, l, v]) => (
        <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <Text style={{ width: 20 }}>{e}</Text>
          <View style={{ flex: 1 }}><D style={{ fontSize: 10, fontWeight: '800' }}>{l}</D><Bar pct={v} style={{ height: 7, marginTop: 2 }} /></View>
          <D style={{ width: 30, textAlign: 'right', fontSize: 12, fontWeight: '900' }}>{v}</D>
        </View>
      ))}
      <View style={cs.mv}><D style={{ fontSize: 12, fontWeight: '900' }}>{cat ? 'Cakar Manja' : 'Gonggong Ceria'}</D><D style={{ fontSize: 12, fontWeight: '900' }}>20</D></View>
      <D style={{ fontSize: 10, fontStyle: 'italic', color: '#444', marginTop: 8, lineHeight: 14 }}>
        {cat ? 'Selalu tahu kapan jam makan tiba, dan tidak ragu mengingatkanmu.' : 'Menyambut jam makan dengan ekor yang tidak berhenti bergoyang.'}
      </D>
    </View>
  );

  const bd = badges(S, p, L);
  const back = (
    <View>
      <View style={cs.ph}><D style={{ fontSize: 16, fontWeight: '900' }}>Lencana {p.name}</D><D style={{ fontSize: 12, fontWeight: '900', color: '#c0392b' }}>{bd.filter(x => x[2]).length}/{bd.length}</D></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 }}>
        {bd.map(([e, l, ok]) => (
          <View key={l} style={[cs.bd, !ok && { opacity: 0.5 }]}>
            <Text style={{ fontSize: 30 }}>{ok ? e : '🔒'}</Text>
            <D style={{ fontSize: 10, fontWeight: '800', textAlign: 'center' }}>{l}</D>
          </View>
        ))}
      </View>
      <D style={{ fontSize: 10, fontStyle: 'italic', color: '#444', marginTop: 10 }}>Selesaikan misi dan jaga streak untuk membuka lencana.</D>
    </View>
  );

  return (
    <Screen theme="card" go={go} back>
      <T style={[st.h1, { fontSize: 30 }]}>Kartu Hewan</T>
      <T style={[st.sub, { marginBottom: 10 }]}>Ketuk kartu untuk membaliknya ↻</T>
      <Animated.View style={{ transform: [{ scaleX: sx }] }}>
        <Pressable onPress={onFlip}>
          <LinearGradient colors={cat ? ['#fbcfe8', '#c4b5fd'] : ['#fde1a8', '#fdba74']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={cs.card}>
            {flip ? back : front}
          </LinearGradient>
        </Pressable>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <Btn kind="wh" style={{ flex: 1 }} onPress={() => go('home')}>‹ Beranda</Btn>
        <Btn kind="yl" style={{ flex: 1 }} onPress={share}>📤 Bagikan</Btn>
      </View>
    </Screen>
  );
}

const cs = {
  card: { borderWidth: 8, borderColor: '#f5c518', borderRadius: 18, padding: 10, minHeight: 440, elevation: 6, shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  ph: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  frame: { borderWidth: 3, borderColor: '#d9b100', borderRadius: 10, alignItems: 'center', padding: 8, marginTop: 8, marginBottom: 4 },
  mv: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8, marginTop: 10 },
  bd: { width: '31%', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 2 },
};
