// Panel progres aksi perangkat memakai token theme.js, outline 1px untuk wadah info,
// tabular-nums untuk penghitung langsung, grid 4/8pt, dan menghormati Reduce Motion.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, useReduceMotion } from '../theme';
import { Sheet, D } from './ui';
import GameButton from './GameButton';
import { Icon } from './Icons';
import PetBody from './PetBody';
import { ConfettiBurst } from './Decor';

export const reduceRun = (r, ev) => {
  if (ev.k === 'step') return { ...r, steps: [...r.steps, { t: ev.t, ok: ev.ok }] };
  if (ev.k === 'grams') return { ...r, g: ev.g, target: ev.target };
  if (ev.k === 'level') return { ...r, bw: ev.bw, s: ev.s };
  if (ev.k === 'done') return { ...r, done: ev };
  return r;
};

function FallingKibble({ reduced }) {
  const parts = useRef([0, 1, 2, 3, 4].map(() => new Animated.Value(0))).current;
  const offsets = [-20, -8, 4, 16, -2];
  const sizes = [9, 7, 10, 8, 7];

  useEffect(() => {
    if (reduced) return undefined;
    const anims = parts.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 125),
          Animated.timing(v, { toValue: 1, duration: 540, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, [reduced, parts]);

  if (reduced) return null;

  return (
    <View pointerEvents="none" style={rs.fallWrap}>
      {parts.map((v, i) => (
        <Animated.View
          key={`k-${i}`}
          style={{
            position: 'absolute',
            left: '50%',
            marginLeft: offsets[i],
            width: sizes[i],
            height: sizes[i] - 2,
            borderRadius: 4,
            backgroundColor: i % 2 === 0 ? COLORS.kibbleDark : COLORS.kibbleLight,
            borderWidth: 1,
            borderColor: COLORS.kibbleBorder,
            opacity: v.interpolate({ inputRange: [0, 0.12, 0.9, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 70] }) },
              { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '120deg' : '-120deg'] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

function FallingWater({ reduced }) {
  const drops = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const ripple = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) return undefined;
    const dAnims = drops.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 180),
          Animated.timing(v, { toValue: 1, duration: 480, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    const rAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(ripple, { toValue: 1, duration: 680, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(ripple, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    dAnims.forEach(a => a.start());
    rAnim.start();
    return () => {
      dAnims.forEach(a => a.stop());
      rAnim.stop();
    };
  }, [reduced, drops, ripple]);

  return (
    <View pointerEvents="none" style={rs.fallWrap}>
      <View style={rs.waterStream} />
      {!reduced ? drops.map((v, i) => (
        <Animated.View
          key={`d-${i}`}
          style={{
            position: 'absolute',
            left: '50%',
            marginLeft: (i - 1) * 9 - 3,
            width: 6,
            height: 10,
            borderRadius: 4,
            backgroundColor: COLORS.blue,
            opacity: v.interpolate({ inputRange: [0, 0.15, 0.9, 1], outputRange: [0, 0.95, 0.9, 0] }),
            transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 66] }) }],
          }}
        />
      )) : null}
      {!reduced ? (
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 4,
            alignSelf: 'center',
            width: 48,
            height: 12,
            borderRadius: RADII.pill,
            borderWidth: 2,
            borderColor: COLORS.blue,
            opacity: ripple.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0.85, 0.35, 0] }),
            transform: [{ scaleX: ripple.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.35] }) }],
          }}
        />
      ) : null}
    </View>
  );
}

function WaterWave({ pct, reduced }) {
  const waveX = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) {
      waveX.setValue(0);
      return undefined;
    }
    const a = Animated.loop(
      Animated.timing(waveX, { toValue: -70, duration: 1300, easing: Easing.linear, useNativeDriver: true }),
    );
    a.start();
    return () => a.stop();
  }, [reduced, waveX]);

  return (
    <View style={[rs.bowlFill, { height: `${Math.min(100, Math.max(8, pct))}%`, backgroundColor: COLORS.blue }]}>
      <Animated.View style={{ position: 'absolute', top: -7, left: 0, width: 220, transform: [{ translateX: waveX }] }}>
        <Svg width={220} height={10} viewBox="0 0 220 10">
          <Path
            d="M0 5 Q17.5 0 35 5 T70 5 T105 5 T140 5 T175 5 T210 5 L220 10 L0 10 Z"
            fill={COLORS.waterWave}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

function Scene({ feed, pct, falling, pet }) {
  const reducedMotion = useReduceMotion();
  const [frame, setFrame] = useState(0);
  const chutePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!falling || reducedMotion) {
      setFrame(0);
      chutePulse.setValue(1);
      return undefined;
    }
    const id = setInterval(() => setFrame(f => (f ? 0 : 1)), 280);
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(chutePulse, { toValue: 1.07, duration: 240, useNativeDriver: true }),
        Animated.timing(chutePulse, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => { clearInterval(id); pulse.stop(); };
  }, [falling, reducedMotion, chutePulse]);

  return (
    <View style={rs.sceneRow}>
      <View style={rs.miniPet}>
        <PetBody
          type={pet.type}
          breed={pet.breed}
          size={84}
          mood={feed ? 'eating' : 'drinking'}
          pose={feed ? 'eat' : 'drink'}
          eq={pet.eq}
          frame={frame}
        />
      </View>

      <View style={rs.scene}>
        <Animated.View style={[rs.nozzle, { transform: [{ scale: chutePulse }] }]}>
          <View style={[rs.nozzleTip, { backgroundColor: feed ? COLORS.orange : COLORS.blue }]} />
        </Animated.View>

        {falling ? (feed ? <FallingKibble reduced={reducedMotion} /> : <FallingWater reduced={reducedMotion} />) : null}

        <View style={rs.bowl}>
          {feed ? (
            <View style={[rs.bowlFill, { height: `${Math.min(100, pct)}%`, backgroundColor: COLORS.kibbleMid }]}>
              <View style={rs.kibbleTop} />
            </View>
          ) : (
            <WaterWave pct={pct} reduced={reducedMotion} />
          )}
        </View>
      </View>
    </View>
  );
}

export default function RunSheet({ run, kind, pet, onClose }) {
  if (!run) return null;
  const feed = kind === 'feed';
  const celebrate = !!run.done;
  const canClose = run.fin || celebrate;
  const running = !run.fin;
  const showScene = feed ? run.g > 0 : (run.s || 0) > 0;

  return (
    <Sheet visible scrollable={!celebrate} onClose={canClose ? onClose : () => {}}>
      {celebrate ? (
        <View style={rs.celebRoot}>
          <View style={rs.center}>
            <View style={[rs.celebBadge, { backgroundColor: feed ? COLORS.orangeSoft : COLORS.blueSoft }]}>
            <Icon name={feed ? 'sparkle' : 'droplet'} size={15} color={feed ? COLORS.orangeText : COLORS.blueText} />
            <D style={rs.celebBadgeT}>
              {feed ? 'Porsi selesai!' : 'Air mangkuk terisi!'}
            </D>
          </View>
          <PetBody type={pet.type} breed={pet.breed} size={126} mood="love" pose="love" eq={pet.eq} />
          <D style={rs.celebDesc}>
            {feed
              ? `+${run.done.grams} g masuk ke mangkuk ${pet.name}`
              : `Mangkuk air ${pet.name} terisi hingga ${run.done.bw}% (${run.done.seconds} dtk)`}
          </D>
          <View style={rs.coinRow}>
            <Icon name="coin" size={26} color={COLORS.amberText} />
            <D style={rs.coinNum}>+{run.done.coins}</D>
          </View>
          <GameButton
            variant="primary"
            tone={feed ? 'orange' : 'blue'}
            icon="check"
            style={{ alignSelf: 'stretch' }}
            onPress={onClose}
          >
            Selesai
          </GameButton>
          </View>
          <ConfettiBurst active />
        </View>
      ) : (
        <View>
          <D style={rs.title}>{feed ? `Memberi makan ${pet.name}...` : 'Mengisi air...'}</D>
          {run.steps.map((s, i) => (
            <View key={`st-${i}`} style={rs.stepRow}>
              <View style={[rs.stepDot, { backgroundColor: s.ok ? COLORS.greenSoft : COLORS.redSoft }]}>
                <Icon name={s.ok ? 'check' : 'alert'} size={13} color={s.ok ? COLORS.greenDark : COLORS.redDark} strokeWidth={2.6} />
              </View>
              <D style={rs.stepTxt}>{s.t}</D>
            </View>
          ))}
          {showScene ? (
            <Scene
              feed={feed}
              pct={feed ? (run.g / run.target) * 100 : run.bw}
              falling={running}
              pet={pet}
            />
          ) : null}
          {showScene ? (
            <D style={rs.counter}>
              {feed ? `+${run.g} g / ${run.target} g` : `${run.s} dtk · ${run.bw}%`}
            </D>
          ) : null}
          {run.fin ? (
            <GameButton variant="tertiary" style={{ marginTop: SPACE.md }} onPress={onClose}>
              Tutup
            </GameButton>
          ) : null}
        </View>
      )}
    </Sheet>
  );
}

const rs = StyleSheet.create({
  sceneRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: SPACE.lg,
    marginVertical: SPACE.md,
    backgroundColor: SEMANTIC.surface.subtle,
    borderRadius: RADII.xl,
    paddingVertical: SPACE.lg,
    paddingHorizontal: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  miniPet: { width: 72, height: 76, alignItems: 'center', justifyContent: 'flex-end' },
  scene: { width: 144, height: 112, alignItems: 'center' },
  nozzle: {
    width: 34,
    height: 14,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: SPACE.xs,
    zIndex: 4,
  },
  nozzleTip: { width: 18, height: 4, borderRadius: 2 },
  fallWrap: { position: 'absolute', top: 0, left: 0, right: 0, height: 74, zIndex: 2 },
  waterStream: {
    position: 'absolute',
    top: 12,
    left: '50%',
    marginLeft: -2,
    width: 4,
    height: 58,
    borderRadius: 2,
    backgroundColor: 'rgba(108, 196, 238, 0.65)',
  },
  bowl: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: 136,
    height: 48,
    borderBottomLeftRadius: 68,
    borderBottomRightRadius: 68,
    backgroundColor: SEMANTIC.surface.muted,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    overflow: 'hidden',
    zIndex: 3,
  },
  bowlFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  kibbleTop: {
    position: 'absolute',
    top: -4,
    left: 10,
    right: 10,
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.kibbleLight,
  },
  celebRoot: { width: '100%', position: 'relative', overflow: 'hidden' },
  center: { width: '100%', alignItems: 'center', paddingTop: SPACE.xs },
  celebBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    marginBottom: SPACE.sm,
  },
  celebBadgeT: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  celebDesc: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary, marginVertical: SPACE.sm, textAlign: 'center' },
  coinRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginBottom: SPACE.lg },
  coinNum: { fontSize: TYPO.size.h1, fontWeight: TYPO.weight.title, color: COLORS.orangeText, ...TYPO.num },
  title: { fontSize: TYPO.size.xl, fontWeight: TYPO.weight.title, marginBottom: SPACE.md },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginVertical: SPACE.xs },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepTxt: { flex: 1, fontSize: TYPO.size.base, fontWeight: TYPO.weight.desc, lineHeight: 20 },
  counter: { fontSize: TYPO.size.h1, fontWeight: TYPO.weight.title, color: COLORS.orangeText, textAlign: 'center', marginVertical: SPACE.sm, ...TYPO.num },
});
