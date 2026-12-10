import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp, OFF_MSG } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO } from '../theme';
import { Screen, T, D, Card, Chips, Stats, st } from '../components/ui';
import GameButton from '../components/GameButton';
import { Icon } from '../components/Icons';
import RunSheet, { reduceRun } from '../components/RunSheet';
import { SAFE_G, QUICK_PORTIONS } from '../data';

export default function Feed({ go }) {
  const A = useApp();
  const { S, cur: p } = A;
  const [run, setRun] = useState(null);
  const [quickG, setQuickG] = useState(p.port);

  const start = async grams => {
    if (A.busy()) return;
    if (!S.online) { A.toast(OFF_MSG); return; }
    const target = grams || p.port;
    setRun({ steps: [], g: 0, target, done: null, fin: false });
    await A.feedManual(ev => setRun(r => (r ? reduceRun(r, ev) : r)), target);
    setRun(r => (r ? { ...r, fin: true } : r));
  };

  const overSafe = p.bowl >= SAFE_G;
  const quickItems = Array.from(new Set([p.port, ...QUICK_PORTIONS]))
    .sort((a, b) => a - b)
    .map(g => [g, g === p.port ? `${g} g (Default)` : `${g} g`]);

  return (
    <Screen
      theme="feed"
      go={go}
      onRefresh={() => A.refreshDevice()}
      refreshing={A.refreshing}
    >
      <T style={st.h1}>Pakan</T>
      <T style={st.sub}>Timbangan mangkuk otomatis · Porsi 5–100 g</T>

      {/* Hero Gauge Card Informasi (outline 1px) */}
      <View style={fs.gaugeCard}>
        <View style={fs.badgeRow}>
          <Icon name="bowl" size={14} color={COLORS.orangeText} strokeWidth={2.4} />
          <Text style={fs.badgeTxt}>Bobot mangkuk {p.name}</Text>
        </View>
        <Text style={fs.bigNum}>{p.bowl} g</Text>
        <View style={[fs.statusPill, overSafe && fs.statusPillWarn]}>
          <Icon
            name={overSafe ? 'alert' : 'check'}
            size={13}
            color={overSafe ? COLORS.redDark : COLORS.greenDark}
            strokeWidth={2.6}
          />
          <Text style={[fs.statusTxt, overSafe && { color: COLORS.redDark }]}>
            {overSafe ? 'Mangkuk penuh (di atas batas aman)' : 'Siap menerima porsi berikutnya'}
          </Text>
        </View>
      </View>

      {/* 4 Kartu Statistik Datar (outline 1px) */}
      <Stats
        items={[
          [`${p.hopper}%`, 'Stok hopper', 'bowl', COLORS.greenText, COLORS.greenSoftAlt],
          [`${p.port} g`, 'Target porsi', 'paw', COLORS.orangeText, COLORS.orangeSoft],
          [`${SAFE_G} g`, 'Batas aman', 'alert', COLORS.redText, COLORS.redSoft],
          [`${p.today} g`, 'Hari ini', 'check', COLORS.purpleText, COLORS.purpleSoft],
        ]}
      />

      <Card>
        <D style={fs.h3}>Beri Pakan Cepat (Quick Feed)</D>
        <Text style={fs.desc}>
          Pilih porsi cepat di bawah ini (5–100 g). Pakan tidak dikeluarkan jika sisa mangkuk ≥ {SAFE_G} g.
        </Text>
        <Chips items={quickItems} value={quickG} onChange={setQuickG} />
        <View style={fs.btnRow}>
          <GameButton
            variant="tertiary"
            icon="calendar"
            iconColor={COLORS.orangeText}
            style={{ flex: 1 }}
            onPress={() => go('sched')}
          >
            Jadwal
          </GameButton>
          <GameButton
            variant="primary"
            tone="orange"
            icon="bowl"
            style={{ flex: 1.3 }}
            onPress={() => start(quickG)}
          >
            Beri {quickG} g
          </GameButton>
        </View>
      </Card>

      <RunSheet run={run} kind="feed" pet={p} onClose={() => setRun(null)} />
    </Screen>
  );
}

const fs = StyleSheet.create({
  gaugeCard: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.xl,
    paddingVertical: SPACE.xxl,
    paddingHorizontal: SPACE.lg,
    marginTop: SPACE.lg,
    alignItems: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.orangeSoft,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  badgeTxt: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  bigNum: {
    fontSize: TYPO.size.display,
    fontWeight: TYPO.weight.title,
    color: COLORS.orangeText,
    letterSpacing: -1.5,
    marginVertical: SPACE.sm,
    ...TYPO.num,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.greenSoft,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  statusPillWarn: { backgroundColor: COLORS.redSoft },
  statusTxt: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: COLORS.greenDark },
  h3: { fontSize: TYPO.size.lg, fontWeight: TYPO.weight.title },
  desc: { fontSize: TYPO.size.sm, color: SEMANTIC.text.secondary, marginVertical: SPACE.md, lineHeight: 18, fontWeight: TYPO.weight.desc },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginTop: SPACE.lg },
});
