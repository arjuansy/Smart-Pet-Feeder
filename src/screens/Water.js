import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useApp, OFF_MSG } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, useReduceMotion } from '../theme';
import { Screen, T, D, Card, Stats, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import RunSheet, { reduceRun } from '../components/RunSheet';
import { tankPct } from '../logic';

function AnimatedTank({ pct }) {
  const reducedMotion = useReduceMotion();
  const waveX = useRef(new Animated.Value(0)).current;
  const bubbles = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (pct <= 0 || reducedMotion) {
      waveX.setValue(0);
      bubbles.forEach(b => b.setValue(0));
      return undefined;
    }
    const w = Animated.loop(
      Animated.timing(waveX, { toValue: -80, duration: 2200, easing: Easing.linear, useNativeDriver: true }),
    );
    const bs = bubbles.map((b, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 650),
          Animated.timing(b, { toValue: 1, duration: 1900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(b, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    w.start();
    bs.forEach(a => a.start());
    return () => {
      w.stop();
      bs.forEach(a => a.stop());
    };
  }, [pct, reducedMotion, waveX, bubbles]);

  const bx = [24, 62, 92];
  const low = pct > 0 && pct <= 20;

  return (
    <View style={[ws.tankShell, low && { borderColor: COLORS.orangeText }]}>
      {pct > 0 ? (
        <View style={[ws.tankFill, { height: `${Math.max(8, pct)}%` }]}>
          <LinearGradient
            colors={low ? [COLORS.orange, COLORS.orangeBar] : [COLORS.waterLight, COLORS.blue]}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View style={[ws.waveWrap, { transform: [{ translateX: waveX }] }]}>
            <Svg width={240} height={14} viewBox="0 0 240 14">
              <Path
                d="M0 7 Q20 0 40 7 T80 7 T120 7 T160 7 T200 7 T240 7 L240 14 L0 14 Z"
                fill={low ? COLORS.coralSoft : COLORS.waterWave}
                opacity={0.85}
              />
            </Svg>
          </Animated.View>
          {!reducedMotion ? bubbles.map((b, i) => (
            <Animated.View
              key={`b-${i}`}
              style={{
                position: 'absolute',
                bottom: 8,
                left: bx[i],
                width: i === 1 ? 8 : 6,
                height: i === 1 ? 8 : 6,
                borderRadius: 99,
                backgroundColor: 'rgba(255,255,255,0.75)',
                opacity: b.interpolate({ inputRange: [0, 0.2, 0.85, 1], outputRange: [0, 0.85, 0.55, 0] }),
                transform: [{ translateY: b.interpolate({ inputRange: [0, 1], outputRange: [0, -86] }) }],
              }}
            />
          )) : null}
        </View>
      ) : null}

      <View style={ws.tankOverlay}>
        <Text style={ws.tankPct}>{pct}%</Text>
        <Text style={ws.tankSub}>
          {pct === 0 ? 'Kosong' : low ? 'Hampir habis' : 'Terisi'}
        </Text>
      </View>
    </View>
  );
}

export default function Water({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [run, setRun] = useState(null);
  const tv = tankPct(S, p);

  const start = async () => {
    if (A.busy()) return;
    if (!S.online) { A.toast(OFF_MSG); return; }
    setRun({ steps: [], bw: p.bw, s: 0, done: null, fin: false });
    await A.pump(ev => setRun(r => (r ? reduceRun(r, ev) : r)));
    setRun(r => (r ? { ...r, fin: true } : r));
  };

  return (
    <Screen
      theme="water"
      go={go}
      onRefresh={() => A.refreshDevice()}
      refreshing={A.refreshing}
    >
      <T style={st.h1}>Air</T>
      <T style={st.sub}>Pengisian air otomatis & pantau tangki</T>

      {/* Hero Tank Card Informasi (outline 1px) */}
      <View style={ws.tankCard}>
        <AnimatedTank pct={tv} />
        <View style={ws.tankMeta}>
          <Icon name="droplet" size={14} color={COLORS.blueText} strokeWidth={2.4} />
          <Text style={ws.tankMetaTxt}>Tangki {p.name} (kapasitas 2–3 L)</Text>
        </View>
      </View>

      {/* 4 Kartu Statistik Datar (outline 1px) */}
      <Stats
        items={[
          [`${p.bw}%`, 'Mangkuk', 'droplet', COLORS.blueText, COLORS.blueSoft],
          [tv ? 'Terisi' : 'Kosong', 'Tangki', tv ? 'check' : 'alert', tv ? COLORS.greenText : COLORS.redText, tv ? COLORS.greenSoftAlt : COLORS.redSoft],
          ['80%', 'Batas atas', 'sparkle', COLORS.purpleText, COLORS.purpleSoft],
          ['15 dtk', 'Batas pompa', 'clock', COLORS.orangeText, COLORS.orangeSoft],
        ]}
      />

      <Card>
        <D style={ws.h3}>Proteksi Anti Dry-Run</D>
        <Text style={ws.desc}>
          Mangkuk diisi otomatis saat air surut. Jika tangki kosong, pompa <Text style={{ fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary }}>tidak dinyalakan</Text> untuk melindungi motor pompa.
        </Text>
        <View style={ws.btnRow}>
          <GameButton
            variant="tertiary"
            icon="bell"
            iconColor={COLORS.purpleText}
            style={{ flex: 1 }}
            onPress={() => go('log')}
          >
            Riwayat
          </GameButton>
          <GameButton
            variant="primary"
            tone="blue"
            icon="droplet"
            style={{ flex: 1.3 }}
            onPress={start}
          >
            Isi Air
          </GameButton>
        </View>
      </Card>

      <RunSheet run={run} kind="water" pet={p} onClose={() => setRun(null)} />
    </Screen>
  );
}

const ws = StyleSheet.create({
  tankCard: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.xl,
    paddingVertical: SPACE.xxl,
    paddingHorizontal: SPACE.lg,
    marginTop: SPACE.lg,
    alignItems: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  tankShell: {
    width: 128,
    height: 156,
    borderRadius: 22,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    backgroundColor: SEMANTIC.surface.alt,
    overflow: 'hidden',
  },
  tankFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  waveWrap: { position: 'absolute', top: -10, left: 0, width: 240 },
  tankOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tankPct: { fontSize: TYPO.size.h1, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, ...TYPO.num },
  tankSub: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, marginTop: SPACE.xs },
  tankMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    marginTop: SPACE.lg,
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  tankMetaTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  h3: { fontSize: TYPO.size.lg, fontWeight: TYPO.weight.title },
  desc: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, marginVertical: SPACE.md, lineHeight: 18, fontWeight: TYPO.weight.desc },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.sm },
});
