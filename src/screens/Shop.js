import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useApp } from '../store';
import { Screen, T, D, Btn, Chips, st } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import { SHOP, SHOP_TABS } from '../data';
import { moodOf } from '../logic';

export default function Shop({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [tab, setTab] = useState('hat');
  return (
    <Screen theme="shop" go={go} back>
      <T style={[st.h1, { fontSize: 30 }]}>Toko</T>
      <T style={st.sub}>Tukar koin dengan aksesori {p.name}</T>
      <View style={{ marginVertical: 12 }}><PetAvatar pet={p} mood={moodOf(p)} still /></View>
      <View style={[st.row, { marginBottom: 10 }]}>
        <T style={{ fontWeight: '900' }}>🪙 {S.coins} koin</T>
        <Chips items={SHOP_TABS} value={tab} onChange={setTab} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SHOP.filter(x => x.slot === tab).map(x => {
          const own = S.own[x.k];
          const on = p.eq[tab] === x.k;
          return (
            <View key={x.k} style={{ width: '48.5%', backgroundColor: '#fff', borderRadius: 16, padding: 10, alignItems: 'center', gap: 6, borderWidth: on ? 3 : 0, borderColor: '#111' }}>
              <Text style={{ fontSize: 34 }}>{x.e}</Text>
              <D style={{ fontSize: 12, fontWeight: '900' }}>{x.n}</D>
              {own
                ? <Btn kind={on ? 'dk' : 'yl'} small style={{ alignSelf: 'stretch' }} onPress={() => A.equip(x.k)}>{on ? 'Dipakai ✓' : 'Pakai'}</Btn>
                : <Btn kind="yl" small disabled={S.coins < x.p} style={{ alignSelf: 'stretch' }} onPress={() => A.buy(x.k)}>🪙 {x.p}</Btn>}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
