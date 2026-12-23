import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp, useClock } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Screen, D, Card, Bar, Stats, IconBtn, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import PetAvatar from '../components/PetAvatar';
import PetFace from '../components/PetFace';
import Hearts from '../components/Hearts';
import ProfileModal from '../components/ProfileModal';
import SimSheet from '../components/SimSheet';
import { PixelFoodBowl, PixelWaterDish, PixelToy, ConfettiBurst } from '../components/Decor';
import { MISSIONS, MAX_PETS, breedOf } from '../data';
import { lvl, moodOf, nextTxt, tankPct, weekChecks } from '../logic';

const WK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const MISSION_COLORS = {
  feed:  { bg: COLORS.orangeSoft, ic: COLORS.orangeText, bar: COLORS.orangeBar },
  water: { bg: COLORS.blueSoft, ic: COLORS.blueText, bar: COLORS.blueBar },
  pat:   { bg: COLORS.pinkSoftAlt, ic: COLORS.pinkText, bar: COLORS.pinkBar },
};

function NextMealRow({ pet }) {
  const d = useClock(15000);
  return (
    <View style={hs.nextRow}>
      <Icon name="clock" size={14} color={COLORS.purpleText} />
      <Text style={hs.nextTxt}>
        Makan berikutnya: <Text style={{ fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num }}>{nextTxt(pet, d)}</Text>
      </Text>
    </View>
  );
}

export default function Home({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [prof, setProf] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [love, setLove] = useState(0);
  const [burst, setBurst] = useState(0);
  const [wig, setWig] = useState(0);
  const [playTick, setPlayTick] = useState(0);
  const [sleeping, setSleeping] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const tm = useRef(null);
  const cfTm = useRef(null);

  const mood = love > Date.now() ? 'love' : moodOf(p);
  const pct = Math.min(100, Math.round((p.today / p.goal) * 100));
  const nowDate = A.now();
  const checks = weekChecks(p, nowDate);
  const ti = (nowDate.getDay() + 6) % 7;
  const L = lvl(S, p);
  const n = p.name;
  const petTypeLabel = p.type === 'cat' ? 'Kucing' : 'Anjing';
  const breedLabel = breedOf(p.type, p.breed).label;

  const moodMeta = sleeping
    ? { text: `${n} sedang tidur siang nyenyak...`, icon: 'clock', bg: COLORS.sleepBg, ic: COLORS.sleepInk }
    : {
        love:    { text: `Aww, ${n} senang sekali!`, icon: 'heart', bg: COLORS.pinkSoft, ic: COLORS.pinkText },
        hungry:  { text: `Mangkuk hampir kosong, ${n} lapar!`, icon: 'bowl', bg: COLORS.orangeSoft, ic: COLORS.orangeText },
        thirsty: { text: `Air ${n} hampir habis, haus nih!`, icon: 'droplet', bg: COLORS.blueSoft, ic: COLORS.blueText },
        happy:   { text: `Perut ${n} kenyang & ceria`, icon: 'sparkle', bg: COLORS.greenSoftAlt, ic: COLORS.greenText },
      }[mood];

  const triggerJoy = () => {
    setSleeping(false);
    A.pat();
    setLove(Date.now() + 4000);
    setBurst(b => b + 1);
    setWig(w => w + 1);
    clearTimeout(tm.current);
    tm.current = setTimeout(() => setLove(0), 4100);
  };

  const triggerPlay = () => {
    setSleeping(false);
    A.pat();
    setPlayTick(t => t + 1);
    setBurst(b => b + 1);
  };

  const onClaim = k => {
    A.claim(k);
    setConfetti(true);
    clearTimeout(cfTm.current);
    cfTm.current = setTimeout(() => setConfetti(false), 1800);
  };

  const onAdd = () => {
    if (A.addPet()) setProf(true);
  };

  return (
    <Screen
      theme="home"
      go={go}
      onRefresh={() => A.refreshDevice()}
      refreshing={A.refreshing}
      overlay={confetti ? <ConfettiBurst active fullScreen /> : null}
      right={
        <>
          <IconBtn icon="sliders" onPress={() => setSettingsOpen(true)} label="Pengaturan" />
          <IconBtn icon="user" onPress={() => setProf(true)} label="Profil hewan" />
          <IconBtn icon="bell" onPress={() => go('log')} label="Notifikasi & log" />
        </>
      }
    >

      {/* 1. Pemilih hewan horizontal (elemen tekan: outline 2px) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={hs.switcher}
      >
        {S.pets.map((q, i) => {
          const active = i === S.pi;
          const qPct = Math.min(100, Math.round((q.today / q.goal) * 100));
          return (
            <Pressable
              key={q.id}
              onPress={() => { setSleeping(false); A.switchPet(i); }}
              accessibilityRole="button"
              accessibilityLabel={`Pilih hewan ${q.name}`}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                hs.pb,
                active && hs.pbOn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={[hs.pbAvatar, active && { backgroundColor: COLORS.yellow }]}>
                <PetFace type={q.type} breed={q.breed} size={28} eq={q.eq} />
              </View>
              <View>
                <Text style={hs.pbN}>{q.name}</Text>
                <Text style={hs.pbS}>{qPct}% target</Text>
              </View>
            </Pressable>
          );
        })}
        {S.pets.length < MAX_PETS ? (
          <Pressable
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel="Tambah hewan"
            style={({ pressed }) => [hs.pbAdd, pressed && { opacity: 0.75 }]}
          >
            <Icon name="plus" size={18} color={COLORS.ink} strokeWidth={2.6} />
          </Pressable>
        ) : null}
      </ScrollView>

      {/* 2. Panggung Panoramik Hewan + Label Nama Ringkas di bagian atas panggung */}
      <View style={hs.hero}>
        <View style={hs.stageWrap}>
          <PetAvatar
            pet={p}
            mood={mood}
            wide
            onPress={triggerJoy}
            wig={wig}
            playTrigger={playTick}
            sleeping={sleeping}
          />

          <View pointerEvents="none" style={hs.stageTopRow}>
            <View style={hs.lvlBadge}>
              <Icon name="sparkle" size={11} color={COLORS.amberText} />
              <Text style={hs.lvlTxt}>Lv {L.l}</Text>
            </View>

            <View style={hs.stageNameWrap}>
              <View style={hs.stageNamePill}>
                <Text style={hs.stageNameT} numberOfLines={1}>{n}</Text>
              </View>
            </View>

            <View style={hs.bondBadge}>
              <Icon name="heart" size={11} color={COLORS.pinkText} />
              <Text style={hs.bondTxt}>{p.pats}</Text>
            </View>
          </View>

          <View style={hs.propsRow}>
            <Pressable
              onPress={() => go('feed')}
              accessibilityRole="button"
              accessibilityLabel="Buka menu pakan"
              style={hs.propTouch}
            >
              <PixelFoodBowl full={p.bowl >= 60} size={36} />
            </Pressable>
            <View style={hs.propsRight}>
              <PixelToy isCat={p.type === 'cat'} onPlay={triggerPlay} />
              <Pressable
                onPress={() => go('water')}
                accessibilityRole="button"
                accessibilityLabel="Buka menu air"
                style={hs.propTouch}
              >
                <PixelWaterDish full={p.bw >= 30} size={36} />
              </Pressable>
            </View>
          </View>
        </View>

        <Hearts burst={burst} />

        {/* 3. Tombol Aktivitas Hewan tepat di bawah panggung */}
        <View style={hs.funRow}>
          <GameButton
            variant="secondary"
            tone="pink"
            icon="heart"
            style={{ flex: 1 }}
            onPress={triggerJoy}
          >
            Elus
          </GameButton>
          <GameButton
            variant="secondary"
            tone="lavender"
            icon="sparkle"
            style={{ flex: 1 }}
            onPress={triggerPlay}
          >
            Lompat
          </GameButton>
          <GameButton
            variant="secondary"
            tone={sleeping ? 'sage' : 'periwinkle'}
            icon="clock"
            style={{ flex: 1 }}
            onPress={() => setSleeping(s => !s)}
          >
            {sleeping ? 'Bangunkan' : 'Tidur Zzz'}
          </GameButton>
        </View>
      </View>

      {/* 4. Aksi Utama (tinggi 56): Beri Makan & Isi Air dengan panah penanda pindah tab */}
      <View style={hs.acts}>
        <GameButton
          variant="primary"
          tone="orange"
          icon="bowl"
          rightIcon="chevron-right"
          style={{ flex: 1 }}
          onPress={() => go('feed')}
          accessibilityLabel="Buka tab Beri Makan"
        >
          Beri Makan
        </GameButton>
        <GameButton
          variant="primary"
          tone="blue"
          icon="droplet"
          rightIcon="chevron-right"
          style={{ flex: 1 }}
          onPress={() => go('water')}
          accessibilityLabel="Buka tab Isi Air"
        >
          Isi Air
        </GameButton>
      </View>

      {/* 5. Kartu Info Jenis & Status Hewan (datar, outline 1px) */}
      <View style={[hs.statusCard, { backgroundColor: moodMeta.bg }]}>
        <View style={hs.statusIc}>
          <Icon name={moodMeta.icon} size={16} color={moodMeta.ic} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={hs.statusType} numberOfLines={1}>
            {petTypeLabel} · {breedLabel}
          </Text>
          <Text style={hs.statusMood} numberOfLines={2}>
            {moodMeta.text}
          </Text>
        </View>
      </View>

      {/* 6. Kartu Progres Hari Ini (kartu informasi: outline 1px) */}
      <Card>
        <View style={st.row}>
          <View style={{ flex: 1 }}>
            <D style={hs.h3}>Progres Hari Ini</D>
            <Text style={hs.progSub}>
              {p.today} dari {p.goal} g · {p.sched.filter(s => s.on).length} jadwal aktif
            </Text>
          </View>
          <View style={hs.pctPill}>
            <Text style={hs.pctText}>{pct}%</Text>
          </View>
        </View>

        <Bar pct={pct} color={COLORS.green} />
        <NextMealRow pet={p} />

        <View style={hs.weekRow}>
          {WK.map((w, i) => {
            const stDay = checks[i];
            const isToday = i === ti;
            return (
              <View key={w} style={[hs.day, isToday && hs.dayNow]}>
                <Text style={[hs.dayLbl, isToday && { color: COLORS.ink }]}>{w}</Text>
                <View
                  style={[
                    hs.dayDot,
                    stDay === 'ok' && hs.dotOk,
                    stDay === 'miss' && hs.dotMiss,
                    stDay === 'today' && hs.dotNow,
                  ]}
                >
                  {stDay === 'ok' ? (
                    <Icon name="check" size={11} color={COLORS.greenDark} strokeWidth={2.8} />
                  ) : stDay === 'miss' ? (
                    <Icon name="x" size={11} color={COLORS.redDark} strokeWidth={2.8} />
                  ) : stDay === 'today' ? (
                    <Icon name="clock" size={11} color={COLORS.ink} strokeWidth={2.5} />
                  ) : (
                    <View style={hs.dotEmpty} />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      {/* 7. 4 Kartu Statistik Datar (outline 1px) */}
      <Stats
        items={[
          [`${p.hopper}%`, 'Stok pakan', 'bowl', COLORS.greenText, COLORS.greenSoftAlt],
          [`${p.bowl} g`, 'Mangkuk', 'paw', COLORS.orangeText, COLORS.orangeSoft],
          [`${tankPct(S, p)}%`, 'Tangki air', 'droplet', COLORS.blueText, COLORS.blueSoft],
          [`${p.bw}%`, 'Air mangkuk', 'sparkle', COLORS.purpleText, COLORS.purpleSoft],
        ]}
      />

      {/* 8. Aksi Sekunder (Tertiary): Kartu EX, Laporan, Toko */}
      <View style={hs.acts}>
        <GameButton
          variant="tertiary"
          icon="card"
          iconColor={COLORS.indigoAccent}
          style={{ flex: 1 }}
          onPress={() => go('card')}
        >
          Kartu EX
        </GameButton>
        <GameButton
          variant="tertiary"
          icon="chart"
          iconColor={COLORS.violetAccent}
          style={{ flex: 1 }}
          onPress={() => go('week')}
        >
          Laporan
        </GameButton>
        <GameButton
          variant="tertiary"
          icon="bag"
          iconColor={COLORS.roseAccent}
          style={{ flex: 1 }}
          onPress={() => go('shop')}
        >
          Toko
        </GameButton>
      </View>

      {/* 9. Kartu Misi Hari Ini (kartu informasi: outline 1px) */}
      <Card>
        <View style={st.row}>
          <D style={hs.h3}>Misi Hari Ini</D>
          <View style={hs.coinTag}>
            <Icon name="coin" size={13} color={COLORS.amberText} />
            <Text style={hs.coinTagT}>{S.coins}</Text>
          </View>
        </View>
        {MISSIONS.map(m => {
          const [v, g] = m.v(p);
          const ok = v >= g;
          const claimed = !!p.claimed[m.k];
          const mc = MISSION_COLORS[m.k] || { bg: COLORS.surfaceMuted, ic: COLORS.ink, bar: COLORS.green };
          return (
            <View key={m.k} style={hs.missionRow}>
              <View style={[hs.missionIc, { backgroundColor: claimed ? COLORS.greenSoft : mc.bg }]}>
                <Icon
                  name={claimed ? 'check' : m.icon}
                  size={16}
                  color={claimed ? COLORS.greenDark : mc.ic}
                />
              </View>
              <View style={{ flex: 1 }}>
                <D style={hs.missionT}>{m.t}</D>
                <Bar
                  pct={Math.min(100, (v / g) * 100)}
                  color={claimed ? COLORS.greenBar : mc.bar}
                  style={{ height: 8, marginTop: SPACE.sm }}
                />
                <Text style={hs.missionMeta}>
                  {Math.min(v, g)}/{g}
                  {m.u}
                </Text>
              </View>
              {claimed ? (
                <View style={hs.donePill}>
                  <Icon name="check" size={15} color={COLORS.greenDark} strokeWidth={2.8} />
                </View>
              ) : (
                <GameButton
                  variant="tertiary"
                  tone="yellow"
                  disabled={!ok}
                  style={{ minWidth: 72 }}
                  onPress={() => onClaim(m.k)}
                >
                  +50
                </GameButton>
              )}
            </View>
          );
        })}
      </Card>

      <ProfileModal visible={prof} onClose={() => setProf(false)} />
      <SimSheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </Screen>
  );
}

const hs = StyleSheet.create({
  switcher: { gap: SPACE.sm, paddingVertical: SPACE.lg },
  pb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: TOUCH.min,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    borderRadius: RADII.pill,
    backgroundColor: SEMANTIC.surface.card,
    paddingVertical: SPACE.xs,
    paddingLeft: SPACE.sm,
    paddingRight: SPACE.lg,
  },
  pbOn: {
    backgroundColor: COLORS.yellowSoft,
  },
  pbAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: SEMANTIC.surface.muted,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pbN: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  pbS: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary, ...TYPO.num },
  pbAdd: {
    width: TOUCH.min,
    height: TOUCH.min,
    borderRadius: 22,
    backgroundColor: COLORS.greenSoft,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: { alignItems: 'center' },
  stageWrap: { width: '100%', position: 'relative' },
  stageTopRow: {
    position: 'absolute',
    top: SPACE.sm,
    left: SPACE.sm,
    right: SPACE.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
  },
  lvlBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    backgroundColor: COLORS.yellowSoft,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    flexShrink: 0,
  },
  lvlTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  stageNameWrap: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },
  stageNamePill: {
    backgroundColor: SEMANTIC.surface.card,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    maxWidth: '100%',
  },
  stageNameT: {
    fontSize: TYPO.size.sm,
    fontWeight: TYPO.weight.title,
    color: SEMANTIC.text.primary,
    textAlign: 'center',
  },
  bondBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    backgroundColor: COLORS.pinkSoft,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    flexShrink: 0,
  },
  bondTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  propsRow: {
    position: 'absolute',
    bottom: SPACE.md,
    left: SPACE.md,
    right: SPACE.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  propsRight: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.xs },
  propTouch: {
    minWidth: TOUCH.min,
    minHeight: TOUCH.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  funRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.md, width: '100%' },
  acts: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.lg },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    marginTop: SPACE.lg,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  statusIc: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    backgroundColor: SEMANTIC.surface.card,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusType: {
    fontSize: TYPO.size.xs,
    fontWeight: TYPO.weight.label,
    color: SEMANTIC.text.secondary,
  },
  statusMood: {
    fontSize: TYPO.size.sm,
    fontWeight: TYPO.weight.label,
    color: SEMANTIC.text.primary,
    marginTop: SPACE.xs,
    lineHeight: 18,
  },
  h3: { fontSize: TYPO.size.lg, fontWeight: TYPO.weight.title },
  progSub: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, marginTop: SPACE.xs, fontWeight: TYPO.weight.desc, ...TYPO.num },
  pctPill: {
    backgroundColor: COLORS.yellowSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  pctText: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, ...TYPO.num },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.md },
  nextTxt: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.desc },
  weekRow: { flexDirection: 'row', gap: SPACE.xs, marginTop: SPACE.md },
  day: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACE.sm,
    borderRadius: RADII.sm,
    backgroundColor: SEMANTIC.surface.alt,
    gap: SPACE.xs,
  },
  dayNow: {
    backgroundColor: COLORS.yellowSoft,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  dayLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary },
  dayDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.dayDotBg,
  },
  dotOk: { backgroundColor: COLORS.greenSoft, borderWidth: BORDERS.card, borderColor: SEMANTIC.border.card },
  dotMiss: { backgroundColor: COLORS.redSoft, borderWidth: BORDERS.card, borderColor: SEMANTIC.border.card },
  dotNow: { backgroundColor: COLORS.white, borderWidth: BORDERS.card, borderColor: SEMANTIC.border.card },
  dotEmpty: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.dayDotEmpty },
  coinTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    backgroundColor: COLORS.yellowSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  coinTagT: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  missionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    marginTop: SPACE.md,
    paddingTop: SPACE.md,
    borderTopWidth: BORDERS.card,
    borderTopColor: SEMANTIC.surface.muted,
  },
  missionIc: {
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missionT: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label },
  missionMeta: { fontSize: TYPO.size.xs, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.desc, marginTop: SPACE.xs, ...TYPO.num },
  donePill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.greenSoft,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
