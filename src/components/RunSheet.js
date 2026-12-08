// Panel progres untuk aksi ke perangkat (beri makan / isi air) + layar sukses.
import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { Sheet, D, Btn } from './ui';
import PetFace from './PetFace';

export const reduceRun = (r, ev) => {
  if (ev.k === 'step') return { ...r, steps: [...r.steps, { t: ev.t, ok: ev.ok }] };
  if (ev.k === 'grams') return { ...r, g: ev.g, target: ev.target };
  if (ev.k === 'level') return { ...r, bw: ev.bw, s: ev.s };
  if (ev.k === 'done') return { ...r, done: { grams: ev.grams, coins: ev.coins } };
  return r;
};

function Falling({ color }) {
  const vs = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const as = vs.map((v, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 170),
      Animated.timing(v, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
    ])));
    as.forEach(a => a.start());
    return () => as.forEach(a => a.stop());
  }, [vs]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 46 }}>
      {vs.map((v, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute', left: '50%', marginLeft: (i - 1) * 14 - 4, width: 8, height: 8, borderRadius: 4, backgroundColor: color,
            opacity: v.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 1] }),
            transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, 44] }) }],
          }}
        />
      ))}
    </View>
  );
}

function Scene({ color, pct, falling }) {
  return (
    <View style={{ height: 92, marginVertical: 6 }}>
      {falling && <Falling color={color} />}
      <View style={{ position: 'absolute', bottom: 0, alignSelf: 'center', width: 130, height: 44, borderBottomLeftRadius: 65, borderBottomRightRadius: 65, backgroundColor: '#e9e9ef', borderWidth: 3, borderColor: '#b8b8c4', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: `${Math.min(100, pct)}%`, backgroundColor: color }} />
      </View>
    </View>
  );
}

export default function RunSheet({ run, kind, pet, onClose }) {
  if (!run) return null;
  const feed = kind === 'feed';
  const celebrate = feed && !!run.done;
  const canClose = run.fin || celebrate;
  const running = !run.fin;
  const showScene = feed ? run.g > 0 : (run.s || 0) > 0;
  return (
    <Sheet visible onClose={canClose ? onClose : () => {}}>
      {celebrate ? (
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 30 }}>🎉</Text>
          <PetFace type={pet.type} breed={pet.breed} size={96} mood="love" eq={pet.eq} />
          <D style={{ fontSize: 18, fontWeight: '900', marginTop: 6 }}>Porsi selesai!</D>
          <D style={{ fontSize: 13, fontWeight: '700', marginVertical: 6 }}>+{run.done.grams} g masuk ke mangkuk {pet.name}</D>
          <D style={{ fontSize: 34, fontWeight: '900', color: '#e0431a', marginBottom: 12 }}>+{run.done.coins} 🪙</D>
          <Btn kind="yl" style={{ alignSelf: 'stretch' }} onPress={onClose}>Selesai</Btn>
        </View>
      ) : (
        <View>
          <D style={{ fontSize: 18, fontWeight: '900', marginBottom: 8 }}>{feed ? `Memberi makan ${pet.name}…` : 'Mengisi air…'}</D>
          {run.steps.map((s, i) => <D key={i} style={{ fontSize: 13, fontWeight: '700', marginVertical: 5 }}>{s.ok ? '✅' : '⛔'} {s.t}</D>)}
          {showScene && <Scene color={feed ? '#a0653a' : '#39b8e0'} pct={feed ? (run.g / run.target) * 100 : run.bw} falling={running} />}
          {showScene && (
            <D style={{ fontSize: 34, fontWeight: '900', color: '#e0431a', textAlign: 'center', marginVertical: 8 }}>
              {feed ? `+${run.g} g / ${run.target} g` : `${run.s} dtk · ${run.bw}%`}
            </D>
          )}
          {run.fin && <Btn kind="dk" style={{ marginTop: 10 }} onPress={onClose}>Tutup</Btn>}
        </View>
      )}
    </Sheet>
  );
}
