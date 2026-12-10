import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO } from '../theme';
import { Screen, T, D, Card, Chips, st } from '../components/ui';
import { Icon } from '../components/Icons';
import { SAFE_G } from '../data';
import { tankPct } from '../logic';

const FILTERS = [
  ['all', 'Semua'],
  ['feed', 'Pakan'],
  ['water', 'Air'],
  ['warn', 'Peringatan'],
];

function mapLogIcon(emoji) {
  if (emoji === '🍖') return { name: 'bowl', bg: COLORS.orangeSoft, ic: COLORS.orangeText, cat: 'feed' };
  if (emoji === '💧') return { name: 'droplet', bg: COLORS.blueSoft, ic: COLORS.blueText, cat: 'water' };
  if (emoji === '📅') return { name: 'calendar', bg: COLORS.yellowSoft, ic: COLORS.amberText, cat: 'feed' };
  if (emoji === '🪙') return { name: 'coin', bg: COLORS.yellowSoft, ic: COLORS.amberText, cat: 'other' };
  if (emoji === '🛍️') return { name: 'bag', bg: COLORS.pinkSoftAlt, ic: COLORS.pinkText, cat: 'other' };
  if (emoji === '⛔') return { name: 'alert', bg: COLORS.redSoft, ic: COLORS.redText, cat: 'warn' };
  return { name: 'bell', bg: COLORS.purpleSoft, ic: COLORS.purpleText, cat: 'other' };
}

export default function Log({ go }) {
  const { S, cur: p } = useApp();
  const [filter, setFilter] = useState('all');

  const alerts = useMemo(() => {
    const list = [];
    if (p.hopper <= 15) list.push(`Stok pakan hopper tinggal ${p.hopper}% — segera isi ulang.`);
    if (tankPct(S, p) <= 0) list.push('Tangki air kosong — pompa dinonaktifkan otomatis (anti dry-run).');
    if (p.bowl >= SAFE_G) list.push(`Sisa mangkuk ${p.bowl} g (≥ ${SAFE_G} g) — pemberian otomatis ditunda.`);
    if (p.bw < 30) list.push(`Air di mangkuk ${p.name} tinggal ${p.bw}% — waktunya isi ulang.`);
    return list;
  }, [S, p]);

  const filteredLogs = useMemo(() => {
    if (filter === 'all') return p.logs;
    return p.logs.filter(l => mapLogIcon(l.i).cat === filter);
  }, [p.logs, filter]);

  return (
    <Screen theme="log" go={go}>
      <T style={st.h1}>Log</T>
      <T style={st.sub}>Riwayat aktivitas & status sensor {p.name}</T>

      {alerts.length > 0 ? (
        <Card bg={COLORS.orangeSoft}>
          <View style={ls.warnRow}>
            <View style={[ls.badgeIc, { backgroundColor: SEMANTIC.surface.card }]}>
              <Icon name="alert" size={18} color={COLORS.redText} strokeWidth={2.5} />
            </View>
            <View style={{ flex: 1, gap: SPACE.xs }}>
              {alerts.map((msg, i) => (
                <Text key={`al-${i}`} style={[ls.bannerTxt, { color: COLORS.coralDark }]}>{msg}</Text>
              ))}
            </View>
          </View>
        </Card>
      ) : (
        <Card bg={COLORS.greenSoft}>
          <View style={ls.warnRow}>
            <View style={[ls.badgeIc, { backgroundColor: SEMANTIC.surface.card }]}>
              <Icon name="check" size={18} color={COLORS.greenDark} strokeWidth={2.6} />
            </View>
            <Text style={[ls.bannerTxt, { color: COLORS.greenDark }]}>
              Semua sensor {p.name} dalam kondisi normal & aman.
            </Text>
          </View>
        </Card>
      )}

      <View style={{ marginTop: SPACE.lg }}>
        <Chips items={FILTERS} value={filter} onChange={setFilter} />
      </View>

      {filteredLogs.map((l, i) => {
        const ic = mapLogIcon(l.i);
        return (
          <View key={`lg-${i}`} style={ls.item}>
            <View style={[ls.icBox, { backgroundColor: ic.bg }]}>
              <Icon name={ic.name} size={17} color={ic.ic} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <D style={ls.title}>{l.t}</D>
              <Text style={ls.desc}>{l.d}</Text>
            </View>
            <Text style={ls.time}>{l.w}</Text>
          </View>
        );
      })}

      {filteredLogs.length === 0 ? (
        <View style={ls.empty}>
          <Icon name="bell" size={24} color={COLORS.purpleText} />
          <Text style={ls.emptyTxt}>Belum ada catatan pada kategori ini.</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const ls = StyleSheet.create({
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  badgeIc: {
    width: 38,
    height: 38,
    borderRadius: RADII.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTxt: { flex: 1, fontSize: TYPO.size.sm, fontWeight: TYPO.weight.descStrong, lineHeight: 18 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.md,
    marginTop: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  icBox: {
    width: 40,
    height: 40,
    borderRadius: RADII.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.title },
  desc: { fontSize: TYPO.size.xs, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.desc, marginTop: SPACE.xs },
  time: { fontSize: TYPO.size.xs, color: SEMANTIC.text.secondary, fontWeight: TYPO.weight.label, ...TYPO.num },
  empty: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.xl,
    marginTop: SPACE.lg,
    alignItems: 'center',
    gap: SPACE.sm,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  emptyTxt: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.desc, color: SEMANTIC.text.secondary },
});
