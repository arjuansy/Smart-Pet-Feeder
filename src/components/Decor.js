// Elemen dekoratif & interaktif bergaya gamifikasi (confetti, stiker pixel-art mangkuk/mainan, dekorasi latar).
// Menghormati pengaturan Reduce Motion (AccessibilityInfo) dengan mematikan animasi berulang.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Rect, Circle, Path } from 'react-native-svg';
import { COLORS, RADII, TYPO, TOUCH, useReduceMotion } from '../theme';

const Px = ({ x, y, w = 1, h = 1, f }) => (
  <Rect x={x} y={y} width={w} height={h + 0.04} fill={f} shapeRendering="crispEdges" />
);

export function PixelFoodBowl({ full = true, size = 34 }) {
  return (
    <Svg width={size} height={size * 0.72} viewBox="0 0 14 10">
      {full ? (
        <>
          <Px x={4} y={1} w={6} h={2} f="#B45309" />
          <Px x={3} y={2} w={8} h={2} f="#D97706" />
          <Px x={5} y={1} w={2} h={1} f="#F59E0B" />
        </>
      ) : null}
      <Px x={2} y={4} w={10} h={1} f="#1E1B2E" />
      <Px x={1} y={5} w={12} h={4} f="#EF4444" />
      <Px x={2} y={5} w={10} h={1} f="#FCA5A5" />
      <Px x={1} y={5} w={1} h={4} f="#1E1B2E" />
      <Px x={12} y={5} w={1} h={4} f="#1E1B2E" />
      <Px x={2} y={9} w={10} h={1} f="#1E1B2E" />
      <Px x={5} y={7} w={4} h={1} f="#FFFFFF" />
    </Svg>
  );
}

export function PixelWaterDish({ full = true, size = 34 }) {
  return (
    <Svg width={size} height={size * 0.72} viewBox="0 0 14 10">
      <Px x={2} y={3} w={10} h={1} f="#1E1B2E" />
      <Px x={3} y={4} w={8} h={1} f={full ? '#38BDF8' : '#E2E8F0'} />
      {full ? <Px x={5} y={4} w={3} h={1} f="#BAE6FD" /> : null}
      <Px x={1} y={5} w={12} h={4} f="#0284C7" />
      <Px x={2} y={5} w={10} h={1} f="#7DD3FC" />
      <Px x={1} y={5} w={1} h={4} f="#1E1B2E" />
      <Px x={12} y={5} w={1} h={4} f="#1E1B2E" />
      <Px x={2} y={9} w={10} h={1} f="#1E1B2E" />
    </Svg>
  );
}

export function PixelToy({ isCat = true, onPlay }) {
  const reducedMotion = useReduceMotion();
  const hop = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  const trigger = () => {
    if (!reducedMotion) {
      hop.setValue(0);
      spin.setValue(0);
      Animated.parallel([
        Animated.sequence([
          Animated.timing(hop, { toValue: -20, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(hop, { toValue: 0, duration: 220, easing: Easing.bounce, useNativeDriver: true }),
        ]),
        Animated.timing(spin, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }
    if (onPlay) onPlay();
  };

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Pressable
      onPress={trigger}
      accessibilityRole="button"
      accessibilityLabel="Mainkan mainan hewan"
      style={ds.toyTouch}
    >
      <Animated.View style={{ transform: [{ translateY: hop }, { rotate }] }}>
        {isCat ? (
          <Svg width={30} height={30} viewBox="0 0 12 12">
            <Px x={3} y={1} w={6} h={1} f="#1E1B2E" />
            <Px x={2} y={2} w={8} h={8} f="#EC4899" />
            <Px x={1} y={3} w={10} h={6} f="#EC4899" />
            <Px x={3} y={3} w={3} h={2} f="#F9A8D4" />
            <Px x={3} y={6} w={6} h={1} f="#BE185D" />
            <Px x={5} y={3} w={1} h={6} f="#BE185D" />
            <Px x={9} y={9} w={2} h={1} f="#F472B6" />
            <Px x={3} y={10} w={6} h={1} f="#1E1B2E" />
          </Svg>
        ) : (
          <Svg width={32} height={22} viewBox="0 0 14 9">
            <Px x={1} y={1} w={2} h={3} f="#FFFFFF" />
            <Px x={1} y={5} w={2} h={3} f="#FFFFFF" />
            <Px x={11} y={1} w={2} h={3} f="#FFFFFF" />
            <Px x={11} y={5} w={2} h={3} f="#FFFFFF" />
            <Px x={3} y={3} w={8} h={3} f="#F8FAFC" />
            <Px x={3} y={2} w={8} h={1} f="#1E1B2E" />
            <Px x={3} y={6} w={8} h={1} f="#1E1B2E" />
          </Svg>
        )}
      </Animated.View>
    </Pressable>
  );
}

const CONFETTI_COLORS = ['#FFCB1F', '#FF6B1A', '#EC4899', '#22C55E', '#38BDF8', '#A855F7'];

const CONFETTI_COUNT = 22;

export function ConfettiBurst({ active = true, fullScreen = false }) {
  const reducedMotion = useReduceMotion();
  const { height: winH } = useWindowDimensions();
  const fallDist = fullScreen ? Math.max(320, Math.round(winH * 0.65)) : 250;

  const pieces = useRef(
    Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
      v: new Animated.Value(0),
      dx: (i % 2 === 0 ? 1 : -1) * (5 + (i % 3) * 5),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      w: i % 3 === 0 ? 9 : 7,
      h: i % 2 === 0 ? 9 : 5,
      delay: ((i * 7) % 9) * 105,
      dur: 1350 + (i % 4) * 180,
    })),
  ).current;

  useEffect(() => {
    if (!active || reducedMotion) return undefined;
    const anims = pieces.map(p => {
      p.v.setValue(0);
      return Animated.loop(
        Animated.sequence([
          Animated.delay(p.delay),
          Animated.timing(p.v, { toValue: 1, duration: p.dur, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(p.v, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      );
    });
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, [active, reducedMotion, pieces]);

  if (!active || reducedMotion) return null;

  return (
    <View
      pointerEvents="none"
      style={[ds.confettiWrap, fullScreen && ds.confettiFull]}
    >
      {pieces.map((p, i) => (
        <Animated.View
          key={`cf-${i}`}
          style={{
            width: p.w,
            height: p.h,
            borderRadius: i % 3 === 0 ? 99 : 2,
            backgroundColor: p.color,
            opacity: p.v.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 0.9, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [-14, fallDist] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', i % 2 ? '260deg' : '-260deg'] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

export function ScreenDecor({ theme = 'home' }) {
  const reducedMotion = useReduceMotion();
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      float.setValue(0);
      return undefined;
    }
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: -8, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [reducedMotion, float]);

  const dark = theme === 'card' || theme === 'week';
  const c1 = dark ? 'rgba(255, 203, 31, 0.25)' : 'rgba(255, 107, 26, 0.14)';
  const c2 = dark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(14, 165, 233, 0.14)';
  const c3 = dark ? 'rgba(236, 72, 153, 0.24)' : 'rgba(124, 58, 237, 0.12)';

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { transform: [{ translateY: float }] }]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 360 720" preserveAspectRatio="xMidYMin slice">
        <Circle cx="325" cy="96" r="24" fill={c1} />
        <Circle cx="28" cy="180" r="16" fill={c2} />
        <Circle cx="336" cy="340" r="18" fill={c3} />
        <Circle cx="22" cy="490" r="22" fill={c1} />
        <Path d="M310 210l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill={c2} />
        <Path d="M44 106l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill={c3} />
        <Path d="M322 540l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill={c2} />
      </Svg>
    </Animated.View>
  );
}

export function TimeOfDayTag({ time }) {
  const h = parseInt(String(time || '07').split(':')[0], 10);
  const meta =
    h < 11
      ? { label: 'Pagi', bg: '#FEF3C7', fg: '#7A4200' }
      : h < 15
        ? { label: 'Siang', bg: '#E0F2FE', fg: '#075985' }
        : h < 19
          ? { label: 'Sore', bg: '#FFEDD5', fg: COLORS.orangeText }
          : { label: 'Malam', bg: '#EDE9FE', fg: '#4C1D95' };

  return (
    <View style={[ds.todPill, { backgroundColor: meta.bg }]}>
      <Text style={[ds.todTxt, { color: meta.fg }]}>{meta.label}</Text>
    </View>
  );
}

const ds = StyleSheet.create({
  toyTouch: {
    minWidth: TOUCH.min,
    minHeight: TOUCH.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confettiWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 6,
    overflow: 'hidden',
    zIndex: 99,
  },
  confettiFull: {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  todPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  todTxt: {
    fontSize: TYPO.size.xs,
    fontWeight: TYPO.weight.label,
  },
});
