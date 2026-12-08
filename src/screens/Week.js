import React, { useState } from 'react';
import { Share, View } from 'react-native';
import { useApp, useClock } from '../store';
import { Screen, T, D, Card, Stats, Btn, st } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import { weekSummary, weekText } from '../logic';

// Laporan mingguan ala "Wrapped": 3 halaman cerita.
export default function Week({ go }) {
  const { cur: p } = useApp();
  const d = useClock();
  const [w, setW] = useState(0);
  const sum = weekSummary(p, d);
  const mx = p.goal * 1.15;
  const next = () => (w < 2 ? setW(w + 1) : go('home'));

  let body;
  if (w === 0) {
    body = (
      <View style={ws.story}>
        <T style={st.sub}>Minggu ini, {p.name} menghabiskan</T>
        <T style={{ fontSize: 56, fontWeight: '900', marginTop: 10, marginBottom: 4 }}>{sum.kg} kg</T>
        <T style={st.sub}>pakan dalam 7 hari</T>
        <View style={{ marginVertical: 18 }}><PetAvatar pet={p} mood="happy" still /></View>
        <T style={st.sub}>rata-rata {sum.avg} g per hari</T>
      </View>
    );
  } else if (w === 1) {
    body = (
      <View style={ws.story}>
        <T style={st.sub}>Pola makan 7 hari terakhir</T>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 150, width: '100%', marginVertical: 14 }}>
          {sum.days.map(x => (
            <View key={x.d + x.g} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
              <View style={{ width: '100%', height: Math.min(120, Math.round((x.g / mx) * 120)), borderTopLeftRadius: 8, borderTopRightRadius: 8, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, backgroundColor: x.now ? '#ffd23f' : 'rgba(255,255,255,0.85)' }} />
              <T style={{ fontSize: 10, fontWeight: '800', textAlign: 'center', lineHeight: 12 }}>{x.d}{'\n'}{x.g}</T>
            </View>
          ))}
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 28 + Math.round(120 / 1.15), borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.85)' }} />
        </View>
        <T style={st.sub}>garis putus-putus = target {p.goal} g · kuning = hari ini</T>
      </View>
    );
  } else {
    body = (
      <View style={[ws.story, { alignItems: 'stretch' }]}>
        <T style={[st.sub, { textAlign: 'center' }]}>Sorotan minggu ini</T>
        <Stats items={[['18:00', 'Jam favorit'], [`${sum.ok}/7`, 'Sesuai target'], [`${sum.refills}x`, 'Isi air']]} />
        <Card>
          <D style={{ fontSize: 15, fontWeight: '900' }}>💡 Insight</D>
          <D style={{ fontSize: 13, color: '#333', marginVertical: 8 }}>{sum.ins}</D>
          <Btn kind="dk" onPress={() => Share.share({ message: weekText(p, d) }).catch(() => {})}>📤 Bagikan ringkasan</Btn>
        </Card>
        <T style={{ fontSize: 10, opacity: 0.85, textAlign: 'center', marginTop: 10 }}>Data contoh untuk prototipe.</T>
      </View>
    );
  }

  return (
    <Screen theme="week" go={go} back>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 10, marginBottom: 6 }}>
        {[0, 1, 2].map(i => <View key={i} style={{ flex: 1, height: 4, borderRadius: 3, backgroundColor: i <= w ? '#fff' : 'rgba(255,255,255,0.35)' }} />)}
      </View>
      {body}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
        <Btn kind="wh" style={{ flex: 1 }} onPress={() => (w > 0 ? setW(w - 1) : go('home'))}>‹ Kembali</Btn>
        <Btn kind="yl" style={{ flex: 1 }} onPress={next}>{w < 2 ? 'Lanjut ›' : 'Selesai'}</Btn>
      </View>
    </Screen>
  );
}

const ws = { story: { alignItems: 'center', paddingTop: 6 } };
