// Kartu Koleksi Hewan bergaya Full-Art Holographic Shiny EX:
// kartu tetap holografik, tombol bawah memakai GameButton, dan menghormati Reduce Motion.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle } from 'react-native-svg';
import { useApp } from '../store';
import { COLORS, TYPO, useReduceMotion } from '../theme';
import { Screen, T, D, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import PetFace from '../components/PetFace';
import PetBody from '../components/PetBody';
import { breedOf, TYPES, PALETTE } from '../data';
import { badges, cardStats, lvl, moodOf } from '../logic';

const BADGE_META = [
  { icon: 'flame', bg: '#FFEDD5', ic: COLORS.orangeText },
  { icon: 'bowl', bg: '#FFE8DC', ic: COLORS.orangeText },
  { icon: 'droplet', bg: '#E0F5FA', ic: COLORS.blueText },
  { icon: 'heart', bg: '#FCE7F3', ic: COLORS.pinkText },
  { icon: 'coin', bg: '#FEF3C7', ic: COLORS.amberText },
  { icon: 'sparkle', bg: '#EDE9FE', ic: COLORS.purpleText },
];

function HoloSparkles({ pulse }) {
  const star = (cx, cy, r) =>
    `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z`;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: pulse }]}>
      <Svg width="100%" height="100%" viewBox="0 0 320 480" preserveAspectRatio="none">
        <Circle cx="52" cy="110" r="24" fill="rgba(255,255,255,0.22)" />
        <Circle cx="272" cy="130" r="30" fill="rgba(255,255,255,0.2)" />
        <Circle cx="240" cy="300" r="22" fill="rgba(255,255,255,0.18)" />
        <Circle cx="44" cy="360" r="26" fill="rgba(255,255,255,0.2)" />
        <Path d={star(54, 130, 18)} fill="#FFFFFF" />
        <Path d={star(268, 96, 16)} fill="#FEF08A" />
        <Path d={star(282, 162, 22)} fill="#FFFFFF" />
        <Path d={star(36, 260, 15)} fill="#BAE6FD" />
        <Path d={star(264, 290, 19)} fill="#FFFFFF" />
        <Path d={star(78, 396, 18)} fill="#FBCFE8" />
        <Path d={star(244, 386, 14)} fill="#FEF08A" />
      </Svg>
    </Animated.View>
  );
}

function EnergyOrb({ color, icon }) {
  return (
    <View style={[cs.orb, { backgroundColor: color }]}>
      <Icon name={icon} size={11} color="#FFFFFF" strokeWidth={2.6} />
    </View>
  );
}

export default function CardScreen({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const reducedMotion = useReduceMotion();
  const [flip, setFlip] = useState(false);
  const [frame, setFrame] = useState(0);
  const sx = useRef(new Animated.Value(1)).current;
  const sheen = useRef(new Animated.Value(-220)).current;
  const pulse = useRef(new Animated.Value(0.75)).current;

  const L = lvl(S, p);
  const cat = p.type === 'cat';
  const b = breedOf(p.type, p.breed);
  const hp = 80 + L.l * 20;
  const stats = cardStats(S, p);
  const feedPct = stats[0][2];
  const waterPct = stats[1][2];

  // Animasi kilau holografik & ekor hewan (otomatis mati jika Reduce Motion aktif)
  useEffect(() => {
    if (reducedMotion) {
      sheen.setValue(-220);
      pulse.setValue(0.8);
      setFrame(0);
      return undefined;
    }
    const sh = Animated.loop(
      Animated.sequence([
        Animated.timing(sheen, { toValue: 420, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.delay(1400),
        Animated.timing(sheen, { toValue: -220, duration: 0, useNativeDriver: true }),
      ]),
    );
    const pu = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.65, duration: 1100, useNativeDriver: true }),
      ]),
    );
    const fId = setInterval(() => setFrame(f => (f ? 0 : 1)), 650);
    sh.start();
    pu.start();
    return () => { sh.stop(); pu.stop(); clearInterval(fId); };
  }, [reducedMotion, sheen, pulse]);

  const onFlip = () => {
    if (reducedMotion) {
      setFlip(f => !f);
      return;
    }
    Animated.timing(sx, { toValue: 0, duration: 170, useNativeDriver: true }).start(() => {
      setFlip(f => !f);
      Animated.timing(sx, { toValue: 1, duration: 170, useNativeDriver: true }).start();
    });
  };

  const share = () =>
    Share.share({
      message: `${p.name} EX (${b.label}) · HP ${hp} · Lv ${L.l} · streak ${S.streak} hari #SmartPetFeeder`,
    }).catch(() => {});

  const cardGrad = cat
    ? ['#F472B6', '#C084FC', '#60A5FA', '#A7F3D0']
    : ['#38BDF8', '#818CF8', '#F472B6', '#FDE047'];

  const front = (
    <LinearGradient colors={cardGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={cs.innerCard}>
      <HoloSparkles pulse={pulse} />
      {!reducedMotion ? (
        <Animated.View
          pointerEvents="none"
          style={[cs.sheenStrip, { transform: [{ translateX: sheen }, { rotate: '22deg' }] }]}
        />
      ) : null}

      <View style={cs.topHeader}>
        <View style={cs.stageBadge}>
          <Text style={cs.stageTxt}>LV {L.l}</Text>
        </View>
        <View style={cs.nameWrap}>
          <Text style={cs.petName} numberOfLines={1}>{p.name}</Text>
          <LinearGradient colors={['#FEF08A', '#F59E0B', '#FDE047']} style={cs.exBadge}>
            <Text style={cs.exTxt}>ex</Text>
          </LinearGradient>
        </View>
        <View style={cs.hpWrap}>
          <Text style={cs.hpLbl}>HP</Text>
          <Text style={cs.hpVal}>{hp}</Text>
          <EnergyOrb color={cat ? '#EC4899' : '#0284C7'} icon={cat ? 'paw' : 'droplet'} />
        </View>
      </View>

      <View style={cs.evoRow}>
        <View style={cs.miniHex}>
          <PetFace type={p.type} breed={p.breed} size={34} mood="happy" eq={p.eq} />
        </View>
        <View style={cs.evoRibbon}>
          <Text style={cs.evoTxt} numberOfLines={1}>
            {TYPES[p.type]} · {b.label}
          </Text>
        </View>
      </View>

      <View style={cs.heroStage}>
        <PetBody
          type={p.type}
          breed={p.breed}
          size={206}
          mood={moodOf(p)}
          eq={p.eq}
          frame={frame}
        />
      </View>

      <View style={cs.movesBox}>
        <View style={cs.moveRow}>
          <View style={cs.orbRow}>
            <EnergyOrb color={cat ? '#EC4899' : '#0284C7'} icon={cat ? 'paw' : 'droplet'} />
            <EnergyOrb color="#475569" icon="sparkle" />
          </View>
          <Text style={cs.moveName}>{cat ? 'Cakar Manja' : 'Gonggong Ceria'}</Text>
          <Text style={cs.moveDmg}>{20 + p.pats * 10}</Text>
        </View>

        <View style={[cs.moveRow, { marginTop: 10 }]}>
          <View style={cs.orbRow}>
            <EnergyOrb color="#FF6B1A" icon="bowl" />
            <EnergyOrb color="#0EA5E9" icon="droplet" />
            <EnergyOrb color="#F59E0B" icon="flame" />
          </View>
          <Text style={cs.moveName}>{cat ? 'Pesta Kibble' : 'Turbo Lahap'}</Text>
          <Text style={cs.moveDmg}>{80 + S.streak * 10}+</Text>
        </View>
        <Text style={cs.moveDesc}>
          Jika target pakan harian ({p.goal} g) dan hidrasi tercapai, bonus koin harian bertambah +50 koin.
        </Text>
      </View>

      <View style={cs.silverRow}>
        <View style={cs.silverPill}>
          <Text style={cs.silverLbl}>pakan</Text>
          <EnergyOrb color="#FF6B1A" icon="bowl" />
          <Text style={cs.silverVal}>{feedPct}%</Text>
        </View>
        <View style={cs.silverPill}>
          <Text style={cs.silverLbl}>hidrasi</Text>
          <EnergyOrb color="#0EA5E9" icon="droplet" />
          <Text style={cs.silverVal}>{waterPct}%</Text>
        </View>
      </View>

      <View style={cs.footerRow}>
        <View style={cs.rarityCol}>
          <Text style={cs.illusTxt}>Smart Pet EX</Text>
          <View style={cs.starsRow}>
            <Text style={cs.starTxt}>{'★'.repeat(Math.min(5, 1 + Math.floor(S.streak / 2)))}</Text>
          </View>
        </View>
        <View style={cs.ruleBox}>
          <View style={cs.ruleHead}>
            <Text style={cs.ruleEx}>ex</Text>
          </View>
          <Text style={cs.ruleTxt} numberOfLines={2}>
            Jaga streak harian untuk lencana & bonus 2x!
          </Text>
        </View>
      </View>
    </LinearGradient>
  );

  const bd = badges(S, p, L);
  const back = (
    <LinearGradient colors={['#1E1B4B', '#312E81', '#4C1D95']} style={cs.innerCard}>
      <HoloSparkles pulse={pulse} />
      <View style={cs.backHead}>
        <Text style={cs.backTitle}>Lencana {p.name} EX</Text>
        <View style={cs.backCountPill}>
          <Text style={cs.backCountTxt}>{bd.filter(x => x[2]).length}/{bd.length}</Text>
        </View>
      </View>
      <View style={cs.badgeGrid}>
        {bd.map(([, l, ok], idx) => {
          const bm = BADGE_META[idx] || BADGE_META[0];
          return (
            <View key={l} style={[cs.bd, ok && { backgroundColor: bm.bg }, !ok && { opacity: 0.55 }]}>
              <View style={[cs.bdCircle, ok && { backgroundColor: '#FFFFFF' }]}>
                <Icon
                  name={ok ? bm.icon : 'lock'}
                  size={20}
                  color={ok ? bm.ic : PALETTE.inkMuted}
                />
              </View>
              <D style={{ fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, textAlign: 'center', marginTop: 6 }}>{l}</D>
            </View>
          );
        })}
      </View>
      <Text style={cs.backFlavor}>
        Selesaikan misi harian dan jaga streak untuk membuka seluruh lencana koleksi holografik.
      </Text>
    </LinearGradient>
  );

  return (
    <Screen theme="card" go={go} back>
      <T style={[st.h1, { fontSize: 30 }]}>Kartu Hewan EX</T>
      <T style={[st.sub, { marginBottom: 14 }]}>Ketuk kartu holografik untuk membalik sisi lencana</T>

      <Animated.View style={{ transform: [{ scaleX: sx }] }}>
        <Pressable onPress={onFlip} accessibilityRole="button" accessibilityLabel="Balik kartu hewan">
          <LinearGradient
            colors={['#E0F2FE', '#FBCFE8', '#FEF08A', '#A7F3D0', '#C4B5FD', '#BAE6FD']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={cs.holoBorder}
          >
            {flip ? back : front}
          </LinearGradient>
        </Pressable>
      </Animated.View>

      <View style={cs.btnRow}>
        <GameButton
          variant="tertiary"
          icon="chevron-left"
          style={{ flex: 1 }}
          onPress={() => go('home')}
        >
          Beranda
        </GameButton>
        <GameButton
          variant="primary"
          tone="yellow"
          icon="share"
          style={{ flex: 1.2 }}
          onPress={share}
        >
          Bagikan Kartu
        </GameButton>
      </View>
    </Screen>
  );
}

const cs = StyleSheet.create({
  holoBorder: {
    borderRadius: 24,
    padding: 8,
    shadowColor: '#38BDF8',
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  innerCard: {
    borderRadius: 18,
    padding: 12,
    minHeight: 496,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.85)',
    justifyContent: 'space-between',
  },
  sheenStrip: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    width: 74,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stageBadge: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  stageTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: '#1E293B', letterSpacing: 0.4 },
  nameWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 5 },
  petName: {
    fontSize: 20,
    fontWeight: TYPO.weight.title,
    color: '#0F172A',
    textShadowColor: 'rgba(255,255,255,0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    flexShrink: 1,
  },
  exBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#1E1B4B',
  },
  exTxt: { fontSize: 13, fontWeight: TYPO.weight.title, fontStyle: 'italic', color: '#1E1B4B' },
  hpWrap: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  hpLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: '#0F172A' },
  hpVal: {
    fontSize: 20,
    fontWeight: TYPO.weight.title,
    color: '#0F172A',
    textShadowColor: 'rgba(255,255,255,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  orb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  evoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  miniHex: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  evoRibbon: {
    backgroundColor: 'rgba(255,255,255,0.82)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  evoTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: '#1E293B', fontStyle: 'italic' },
  heroStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -6,
  },
  movesBox: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  orbRow: { flexDirection: 'row', gap: 3 },
  moveName: { flex: 1, fontSize: 15, fontWeight: TYPO.weight.title, color: '#0F172A' },
  moveDmg: { fontSize: 17, fontWeight: TYPO.weight.title, color: '#0F172A' },
  moveDesc: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, color: '#1E293B', marginTop: 4, lineHeight: 15 },
  silverRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  silverPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(248, 250, 252, 0.92)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  silverLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: '#334155' },
  silverVal: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.title, color: '#0F172A' },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  rarityCol: { width: 88 },
  illusTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, fontStyle: 'italic', color: '#0F172A' },
  starsRow: { marginTop: 1 },
  starTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.title, color: COLORS.orangeText },
  ruleBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF08A',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#CA8A04',
    overflow: 'hidden',
  },
  ruleHead: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ruleEx: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.title, fontStyle: 'italic', color: '#FACC15' },
  ruleTxt: { flex: 1, fontSize: TYPO.size.xs, fontWeight: TYPO.weight.descStrong, color: '#1E293B', paddingHorizontal: 6, lineHeight: 14 },
  backHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  backTitle: { fontSize: 18, fontWeight: TYPO.weight.title, color: '#FFFFFF' },
  backCountPill: { backgroundColor: '#FFCB1F', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  backCountTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.title, color: '#3B2300' },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  bd: {
    width: '31%',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  bdCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backFlavor: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, fontStyle: 'italic', color: '#DDD6FE', marginTop: 14, textAlign: 'center', lineHeight: 16 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
});
