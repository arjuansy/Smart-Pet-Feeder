import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useApp } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH } from '../theme';
import { Screen, T, D, Card, Stats, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import PetAvatar from '../components/PetAvatar';
import { weekSummary, weekText } from '../logic';

const BAR_PASTELS = [
  COLORS.waterLight,
  COLORS.lavender,
  COLORS.pink,
  COLORS.yellow,
  COLORS.sage,
  COLORS.periwinkle,
];

const STORY_LABELS = ['Total', 'Grafik 7 Hari', 'Sorotan'];

function TargetRing({ ok, total = 7 }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, ok / total);
  return (
    <View style={ws.ringWrap}>
      <Svg width={60} height={60} viewBox="0 0 60 60">
        <Circle cx="30" cy="30" r={r} stroke={COLORS.dayDotBg} strokeWidth="6" fill="none" />
        <Circle
          cx="30"
          cy="30"
          r={r}
          stroke={COLORS.green}
          strokeWidth="6"
          fill="none"
          strokeDasharray={`${c * pct} ${c}`}
          strokeLinecap="round"
          rotation="-90"
          origin="30, 30"
        />
      </Svg>
      <Text style={ws.ringTxt}>{Math.round(pct * 100)}%</Text>
    </View>
  );
}

export default function Week({ go }) {
  const A = useApp();
  const { cur: p } = A;
  const d = A.now();
  const [w, setW] = useState(0);
  const sum = weekSummary(p, d);
  const mx = Math.max(p.goal * 1.15, ...sum.days.map(x => x.g));
  const next = () => (w < 2 ? setW(w + 1) : go('home'));

  let body;
  if (w === 0) {
    body = (
      <View style={ws.story}>
        <Card style={ws.heroCard}>
          <View style={ws.heroTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={ws.heroCap}>Total pakan 7 hari</Text>
              <Text style={ws.bigKg}>{sum.kg} kg</Text>
            </View>
            <TargetRing ok={sum.ok} />
          </View>
          <View style={ws.avatarWrap}>
            <PetAvatar pet={p} mood="happy" size={146} still />
          </View>
          <View style={ws.miniStats}>
            <View style={[ws.miniChip, { backgroundColor: COLORS.orangeSoft }]}>
              <Icon name="bowl" size={14} color={COLORS.orangeText} />
              <Text style={ws.miniChipT}>Rata-rata {sum.avg} g/hari</Text>
            </View>
            <View style={[ws.miniChip, { backgroundColor: COLORS.greenSoft }]}>
              <Icon name="check" size={14} color={COLORS.greenDark} />
              <Text style={ws.miniChipT}>{sum.ok}/7 hari target</Text>
            </View>
          </View>
        </Card>
      </View>
    );
  } else if (w === 1) {
    const targetBottom = 34 + Math.round((p.goal / mx) * 130);
    body = (
      <View style={ws.story}>
        <Card style={{ width: '100%' }}>
          <View style={[st.row, { marginBottom: SPACE.sm }]}>
            <D style={{ fontSize: TYPO.size.base, fontWeight: TYPO.weight.title }}>Asupan Harian (gram)</D>
            <View style={ws.targetBadge}>
              <Text style={ws.targetBadgeT}>Target {p.goal} g</Text>
            </View>
          </View>

          <View style={ws.chartWrap}>
            {[0.33, 0.66].map(frac => (
              <View
                key={`grid-${frac}`}
                pointerEvents="none"
                style={[ws.gridLine, { bottom: 34 + Math.round(130 * frac) }]}
              />
            ))}

            {sum.days.map((x, idx) => {
              const h = Math.max(12, Math.min(130, Math.round((x.g / mx) * 130)));
              const fill = x.now ? COLORS.orange : BAR_PASTELS[idx % BAR_PASTELS.length];
              return (
                <View key={`${x.d}-${idx}`} style={ws.barCol}>
                  <Text style={[ws.valLbl, x.now && { color: COLORS.orangeText, fontWeight: TYPO.weight.title }]}>
                    {x.g}
                  </Text>
                  <View
                    style={[
                      ws.barRect,
                      { height: h, backgroundColor: fill },
                    ]}
                  />
                  <Text style={[ws.dayLbl, x.now && { color: COLORS.orangeText, fontWeight: TYPO.weight.title }]}>
                    {x.now ? 'Kini' : x.d}
                  </Text>
                </View>
              );
            })}

            <View pointerEvents="none" style={[ws.targetLine, { bottom: targetBottom }]} />
          </View>

          <View style={ws.legendRow}>
            <View style={ws.legendItem}>
              <View style={[ws.legendDot, { backgroundColor: COLORS.orange }]} />
              <Text style={ws.legendTxt}>Hari ini ({p.today} g)</Text>
            </View>
            <View style={ws.legendItem}>
              <View style={ws.legendDash} />
              <Text style={ws.legendTxt}>Target harian</Text>
            </View>
          </View>
        </Card>
      </View>
    );
  } else {
    body = (
      <View style={[ws.story, { alignItems: 'stretch' }]}>
        <Stats
          items={[
            [sum.favHour, 'Jam favorit', 'clock', COLORS.orangeText, COLORS.orangeSoft],
            [`${sum.ok}/7`, 'Sesuai target', 'check', COLORS.greenText, COLORS.greenSoftAlt],
            [`${sum.refills}x`, 'Isi air', 'droplet', COLORS.blueText, COLORS.blueSoft],
          ]}
        />

        <Card>
          <View style={ws.insHead}>
            <View style={ws.insIcon}>
              <Icon name="sparkle" size={16} color={COLORS.purpleText} />
            </View>
            <D style={{ fontSize: TYPO.size.lg, fontWeight: TYPO.weight.title }}>Insight Mingguan</D>
          </View>
          <Text style={ws.insTxt}>{sum.ins}</Text>
          <GameButton
            variant="primary"
            tone="orange"
            icon="share"
            onPress={() => Share.share({ message: weekText(p, d) }).catch(() => {})}
          >
            Bagikan Ringkasan
          </GameButton>
        </Card>

        {!sum.hasRealHistory ? (
          <T style={ws.protoNote}>
            Hari sebelum aplikasi dipasang memakai pembanding awal; hari ini & selanjutnya tercatat otomatis.
          </T>
        ) : null}
      </View>
    );
  }

  return (
    <Screen theme="week" go={go} back>
      <T style={st.h1}>Laporan</T>
      <T style={st.sub}>Ringkasan nutrisi & pola makan {p.name}</T>

      <View style={ws.progressRow}>
        {STORY_LABELS.map((lbl, i) => {
          const active = i === w;
          const passed = i <= w;
          return (
            <Pressable
              key={lbl}
              onPress={() => setW(i)}
              accessibilityRole="button"
              accessibilityLabel={`Buka bagian ${lbl}`}
              accessibilityState={{ selected: active }}
              style={ws.progTouch}
            >
              <View style={[ws.progSeg, { backgroundColor: passed ? COLORS.yellow : 'rgba(255,255,255,0.28)' }]} />
              <Text style={[ws.progLbl, active && { color: COLORS.yellow, opacity: 1 }]}>{lbl}</Text>
            </Pressable>
          );
        })}
      </View>

      {body}

      <View style={ws.navRow}>
        <GameButton
          variant="tertiary"
          icon="chevron-left"
          style={{ flex: 1 }}
          onPress={() => (w > 0 ? setW(w - 1) : go('home'))}
        >
          Kembali
        </GameButton>
        <GameButton
          variant="primary"
          tone="orange"
          icon={w < 2 ? 'chevron-right' : 'check'}
          style={{ flex: 1.2 }}
          onPress={next}
        >
          {w < 2 ? 'Lanjut' : 'Selesai'}
        </GameButton>
      </View>
    </Screen>
  );
}

const ws = StyleSheet.create({
  progressRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.lg, marginBottom: SPACE.sm },
  progTouch: { flex: 1, minHeight: TOUCH.min, justifyContent: 'center', gap: SPACE.xs },
  progSeg: { height: 6, borderRadius: RADII.pill },
  progLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: COLORS.white, opacity: 0.85, textAlign: 'center' },
  story: { alignItems: 'center', paddingTop: SPACE.xs },
  heroCard: { width: '100%', alignItems: 'center', paddingVertical: SPACE.xl },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', width: '100%', justifyContent: 'space-between' },
  heroCap: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary },
  bigKg: { fontSize: TYPO.size.hero, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, marginTop: SPACE.xs, letterSpacing: -1.5, ...TYPO.num },
  ringWrap: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center' },
  ringTxt: { position: 'absolute', fontSize: TYPO.size.sm, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary, ...TYPO.num },
  avatarWrap: { marginVertical: SPACE.lg },
  miniStats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACE.sm, marginTop: SPACE.xs },
  miniChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  miniChipT: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  targetBadge: {
    backgroundColor: COLORS.yellowSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.xs,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  targetBadgeT: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary, ...TYPO.num },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACE.sm,
    height: 184,
    width: '100%',
    marginTop: SPACE.md,
    marginBottom: SPACE.sm,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: BORDERS.card,
    borderColor: COLORS.dayDotBg,
  },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: SPACE.xs },
  barRect: {
    width: '100%',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  valLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary, ...TYPO.num },
  dayLbl: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  targetLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.blueText,
  },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.lg, marginTop: SPACE.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5, borderWidth: BORDERS.card, borderColor: SEMANTIC.border.card },
  legendDash: { width: 14, height: 2, backgroundColor: COLORS.blueText },
  legendTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary },
  insHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  insIcon: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.purpleSoft,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insTxt: { fontSize: TYPO.size.base, color: SEMANTIC.text.secondary, marginVertical: SPACE.md, lineHeight: 20, fontWeight: TYPO.weight.desc },
  protoNote: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.desc, opacity: 0.9, textAlign: 'center', marginTop: SPACE.md, lineHeight: 16 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.lg },
});
