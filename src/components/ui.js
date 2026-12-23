// Komponen UI dasar bergaya Cozy Hand-Drawn Storybook:
// token terpusat dari theme.js, auto-adaptasi IconBtn pada Mode Malam via ThemeCtx,
// Sheet & Screen bebas hambatan scroll di seluruh area, Reduce Motion, tabular-nums, dan grid 4/8pt.
import React, { createContext, useContext } from 'react';
import {
  ActivityIndicator, View, Text, Pressable, RefreshControl, ScrollView, Modal,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { THEMES } from '../data';
import { useApp } from '../store';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH, useReduceMotion } from '../theme';
import { Icon } from './Icons';
import StorybookBackground from './StorybookBackground';

export const ThemeCtx = createContext(THEMES.home);

export const T = ({ style, ...p }) => {
  const th = useContext(ThemeCtx);
  return <Text {...p} style={[{ color: th.fg }, style]} />;
};
export const D = ({ style, ...p }) => <Text {...p} style={[{ color: SEMANTIC.text.primary }, style]} />;

export const Chip = ({ children, icon, tone = 'neutral', dark, style }) => {
  const map = {
    online:  { bg: COLORS.greenSoft, fg: COLORS.greenDark, ic: COLORS.greenText },
    offline: { bg: COLORS.redSoft, fg: COLORS.redDark, ic: COLORS.redIcon },
    amber:   { bg: COLORS.yellowSoft, fg: COLORS.amberDark, ic: COLORS.amberText },
    coral:   { bg: COLORS.coralSoft, fg: COLORS.coralDark, ic: COLORS.orangeText },
    neutral: { bg: COLORS.cream, fg: COLORS.ink, ic: COLORS.ink },
  };
  const c = dark ? map.offline : (map[tone] || map.neutral);
  return (
    <View style={[st.chip, { backgroundColor: c.bg }, style]}>
      {icon ? <Icon name={icon} size={12} color={c.ic} strokeWidth={2.4} /> : null}
      <Text style={[st.chipT, { color: c.fg }]} numberOfLines={1}>{children}</Text>
    </View>
  );
};

export const IconBtn = ({ icon, children, onPress, label, dark }) => {
  const th = useContext(ThemeCtx);
  const isDark = dark ?? !!th?.dark;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label || icon || 'Tombol'}
      hitSlop={4}
      style={({ pressed }) => [
        st.ib,
        isDark && { backgroundColor: COLORS.nightBtn, borderColor: SEMANTIC.border.night },
        pressed && { opacity: 0.85, transform: [{ translateY: 2 }] },
      ]}
    >
      {icon
        ? <Icon name={icon} size={18} color={isDark ? COLORS.white : COLORS.ink} strokeWidth={2.3} />
        : <Text style={{ fontSize: TYPO.size.lg, fontWeight: TYPO.weight.label, color: isDark ? COLORS.white : COLORS.ink }}>{children}</Text>}
    </Pressable>
  );
};

const KINDS = {
  dk: [COLORS.ink, COLORS.white],
  pr: [COLORS.orange, COLORS.ink],
  or: [COLORS.orange, COLORS.ink],
  yl: [COLORS.yellow, COLORS.ink],
  rd: [COLORS.redSoftBtn, COLORS.ink],
  wh: [COLORS.cream, COLORS.ink],
  sf: [COLORS.cream, COLORS.ink],
  bl: [COLORS.blue, COLORS.ink],
  pp: [COLORS.lavender, COLORS.ink],
  pk: [COLORS.pink, COLORS.ink],
};

export function Btn({ kind = 'dk', icon, loading, children, onPress, disabled, style, small, accessibilityLabel }) {
  const [bg, fg] = KINDS[kind] || KINDS.dk;
  const isDisabled = disabled || loading;
  const textColor = isDisabled && !loading ? SEMANTIC.text.disabled : fg;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || (typeof children === 'string' ? children : undefined)}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      style={({ pressed }) => [
        st.btn,
        {
          backgroundColor: isDisabled && !loading ? SEMANTIC.surface.disabled : bg,
          opacity: pressed ? 0.88 : 1,
          transform: [{ translateY: pressed ? 1 : 0 }],
        },
        small && st.btnSmall,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={small ? 14 : 16} color={textColor} strokeWidth={2.3} /> : null}
          <Text style={[st.btnT, { color: textColor }, small && { fontSize: TYPO.size.sm }]} numberOfLines={1}>
            {children}
          </Text>
        </>
      )}
    </Pressable>
  );
}

// Kartu informasi datar: latar krem lembut, outline 1px agar jelas bukan tombol
export const Card = ({ children, bg, borderColor, style }) => (
  <View
    style={[
      st.card,
      bg && { backgroundColor: bg },
      borderColor && { borderColor },
      style,
    ]}
  >
    {children}
  </View>
);

export const Bar = ({ pct, color, trackColor, style }) => (
  <View style={[st.bar, trackColor && { backgroundColor: trackColor }, style]}>
    <View
      style={[
        st.barI,
        {
          width: `${Math.max(0, Math.min(100, pct))}%`,
          backgroundColor: color || COLORS.green,
        },
      ]}
    />
  </View>
);

// Kartu statistik datar: outline 1px, tanpa efek 3D, angka memakai tabular-nums
export const Stats = ({ items }) => {
  const twoByTwo = items.length === 4;
  return (
    <View style={[st.stats, twoByTwo && st.statsGrid]}>
      {items.map(([v, l, ic, accentColor, iconBg]) => {
        const accent = typeof accentColor === 'string' ? accentColor : COLORS.ink;
        const badgeBg = typeof iconBg === 'string' ? iconBg : COLORS.surfaceMuted;
        return (
          <View
            key={l}
            style={[st.stat, twoByTwo && st.statHalf]}
          >
            {ic ? (
              <View style={[st.statIc, { backgroundColor: badgeBg }]}>
                <Icon name={ic} size={16} color={accent} strokeWidth={2.4} />
              </View>
            ) : null}
            <View style={twoByTwo ? { flex: 1 } : { alignItems: 'center' }}>
              <Text style={[st.statV, { color: accent }]} numberOfLines={1}>{v}</Text>
              <Text style={[st.statL, twoByTwo && { textAlign: 'left' }]} numberOfLines={1}>{l}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export const Stepper = ({ value, onMinus, onPlus }) => (
  <View style={st.stepper}>
    <Pressable
      onPress={onMinus}
      accessibilityRole="button"
      accessibilityLabel="Kurangi"
      style={({ pressed }) => [st.stepB, pressed && { opacity: 0.75 }]}
    >
      <Icon name="minus" size={18} color={COLORS.ink} strokeWidth={2.6} />
    </Pressable>
    <Text style={st.stepVal}>{value}</Text>
    <Pressable
      onPress={onPlus}
      accessibilityRole="button"
      accessibilityLabel="Tambah"
      style={({ pressed }) => [st.stepB, st.stepBPlus, pressed && { opacity: 0.75 }]}
    >
      <Icon name="plus" size={18} color={COLORS.white} strokeWidth={2.6} />
    </Pressable>
  </View>
);

export const Chips = ({ items, value, onChange }) => (
  <View style={st.chipsWrap}>
    {items.map(([k, label]) => {
      const on = value === k;
      return (
        <Pressable
          key={k}
          onPress={() => onChange(k)}
          accessibilityRole="button"
          accessibilityLabel={String(label)}
          accessibilityState={{ selected: on }}
          style={({ pressed }) => [st.cp, on && st.cpOn, pressed && { opacity: 0.85 }]}
        >
          <Text style={[st.cpT, on && { color: COLORS.white }]}>{label}</Text>
        </Pressable>
      );
    })}
  </View>
);

export const Label = ({ children }) => <Text style={st.label}>{children}</Text>;

// Deteksi pesan peringatan/error untuk banner umpan balik di dalam Sheet
const isAlertToast = txt => /sudah ada|maksimal|offline|timeout|belum cukup|tidak ada|gagal|kosong/i.test(txt || '');

// Bottom Sheet bebas hambatan scroll: backdrop Pressable sejajar (sibling), bukan pembungkus ScrollView
export function Sheet({ visible, onClose, scrollable = true, children }) {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const reducedMotion = useReduceMotion();
  if (!visible) return null;
  const toastMsg = app?.msg || '';
  const isErr = isAlertToast(toastMsg);

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reducedMotion ? 'none' : 'slide'}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={st.ov}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup panel"
        />
        <View style={[st.box, { paddingBottom: Math.max(SPACE.xxl, ins.bottom + SPACE.lg) }]}>
          <View style={st.handle} />
          {toastMsg ? (
            <View
              accessibilityLiveRegion="polite"
              style={[st.sheetToast, isErr && st.sheetToastErr]}
            >
              <Icon
                name={isErr ? 'alert' : 'sparkle'}
                size={15}
                color={isErr ? COLORS.redDark : COLORS.yellow}
                strokeWidth={2.5}
              />
              <Text style={[st.sheetToastT, isErr && { color: COLORS.redDark }]}>
                {toastMsg}
              </Text>
            </View>
          ) : null}
          {scrollable ? (
            <ScrollView
              style={st.sheetScroll}
              contentContainerStyle={st.sheetScrollContent}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator
            >
              {children}
            </ScrollView>
          ) : (
            <View style={st.sheetCompact}>{children}</View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// SafeAreaView + header fleksibel aman di layar 360dp + ScrollView penuh yang selalu bisa digulir
export function Screen({ theme, go, back, right, overlay, onRefresh, refreshing = false, children }) {
  const baseTh = THEMES[theme] || THEMES.home;
  const { S } = useApp();
  const ins = useSafeAreaInsets();
  const env = S.envCfg || { mode: 'day', weather: 'clear' };

  const isNight =
    theme === 'card' ||
    theme === 'week' ||
    env.mode === 'night' ||
    (env.mode === 'auto' && (new Date().getHours() < 6 || new Date().getHours() >= 18));

  const th = isNight
    ? { ...baseTh, fg: COLORS.white, sub: COLORS.nightSub, dark: true }
    : { ...baseTh, fg: COLORS.ink, dark: false };
  const isEsp = S.deviceCfg?.mode === 'esp32';

  return (
    <ThemeCtx.Provider value={th}>
      <StorybookBackground theme={theme} mode={env.mode} weather={env.weather}>
        <SafeAreaView style={st.safe} edges={['top', 'left', 'right']}>
          <ScrollView
            style={st.safe}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: SPACE.sm,
              paddingHorizontal: SPACE.lg,
              paddingBottom: 144 + ins.bottom,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={th.ac}
                  colors={[th.ac]}
                />
              ) : undefined
            }
          >
            <View style={st.headerRow}>
              <View style={st.topLeft}>
                {back ? (
                  <IconBtn icon="chevron-left" dark={isNight} onPress={() => go('home')} label="Kembali" />
                ) : null}
                <Chip icon={S.online ? 'wifi' : 'wifi-off'} tone={S.online ? 'online' : 'offline'}>
                  {S.online ? (isEsp ? 'ESP32' : 'Simulasi') : 'Offline'}
                </Chip>
                <Chip icon="coin" tone="amber">{S.coins}</Chip>
                <Chip icon="flame" tone="coral">{S.streak}</Chip>
              </View>
              {right ? <View style={st.topRight}>{right}</View> : null}
            </View>

            {!S.online ? (
              <View style={st.ban}>
                <Icon name="wifi-off" size={15} color={COLORS.offlineIcon} />
                <Text style={st.banT}>
                  Mode Offline — jadwal tetap berjalan otomatis di perangkat, data disinkron saat Wi-Fi pulih.
                </Text>
              </View>
            ) : null}

            {children}
          </ScrollView>
          {overlay || null}
        </SafeAreaView>
      </StorybookBackground>
    </ThemeCtx.Provider>
  );
}

export const st = StyleSheet.create({
  safe: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACE.sm },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: SPACE.sm },
  topLeft: { flex: 1, flexDirection: 'row', gap: SPACE.xs, alignItems: 'center', flexWrap: 'wrap', minWidth: 0 },
  topRight: { flexDirection: 'row', gap: SPACE.sm, alignItems: 'center', flexShrink: 0 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    paddingVertical: SPACE.xs,
    paddingHorizontal: SPACE.sm,
    borderRadius: RADII.pill,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  chipT: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, letterSpacing: 0.1, ...TYPO.num },
  ib: {
    width: TOUCH.min,
    height: TOUCH.min,
    borderRadius: RADII.md,
    backgroundColor: SEMANTIC.surface.button,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    flexDirection: 'row',
    gap: SPACE.sm,
    borderRadius: RADII.lg,
    minHeight: 48,
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
  },
  btnSmall: { minHeight: TOUCH.min, paddingVertical: SPACE.sm, paddingHorizontal: SPACE.md, borderRadius: RADII.md },
  btnT: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, letterSpacing: 0.15 },
  card: {
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.xl,
    padding: SPACE.lg,
    marginTop: SPACE.lg,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  bar: {
    height: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.track,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    overflow: 'hidden',
    marginTop: SPACE.sm,
  },
  barI: { height: '100%', borderRadius: RADII.pill },
  stats: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.lg },
  statsGrid: { flexWrap: 'wrap' },
  stat: {
    flex: 1,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.md,
    paddingHorizontal: SPACE.md,
    alignItems: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  statHalf: {
    flex: 0,
    width: '48.6%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
  },
  statIc: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  statV: { fontSize: TYPO.size.lg, fontWeight: TYPO.weight.title, ...TYPO.num },
  statL: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary, textAlign: 'center', marginTop: SPACE.xs },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.lg,
    padding: SPACE.sm,
  },
  stepB: {
    width: TOUCH.min,
    height: TOUCH.min,
    borderRadius: RADII.sm,
    backgroundColor: SEMANTIC.surface.muted,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBPlus: { backgroundColor: COLORS.ink },
  stepVal: { fontWeight: TYPO.weight.title, fontSize: TYPO.size.base, color: SEMANTIC.text.primary, ...TYPO.num },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  cp: {
    minHeight: TOUCH.min,
    justifyContent: 'center',
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.pill,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.lg,
  },
  cpOn: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  cpT: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  label: { fontSize: TYPO.size.sm, fontWeight: TYPO.weight.label, color: SEMANTIC.text.secondary, marginTop: SPACE.lg, marginBottom: SPACE.sm },
  ov: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  box: {
    width: '100%',
    backgroundColor: SEMANTIC.surface.card,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    borderTopWidth: BORDERS.card,
    borderLeftWidth: BORDERS.card,
    borderRightWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.md,
    maxHeight: '88%',
    flexShrink: 1,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetScrollContent: {
    paddingBottom: SPACE.lg,
  },
  sheetCompact: {
    width: '100%',
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.handle,
    alignSelf: 'center',
    marginBottom: SPACE.md,
  },
  sheetToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.ink,
    borderRadius: RADII.md,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    marginBottom: SPACE.md,
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  sheetToastErr: {
    backgroundColor: SEMANTIC.surface.danger,
    borderColor: SEMANTIC.border.card,
  },
  sheetToastT: {
    flex: 1,
    fontSize: TYPO.size.sm,
    fontWeight: TYPO.weight.descStrong,
    color: SEMANTIC.text.inverse,
    lineHeight: 18,
  },
  ban: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.ink,
    borderRadius: RADII.lg,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    marginTop: SPACE.sm,
  },
  banT: { color: SEMANTIC.text.inverse, fontSize: TYPO.size.xs, fontWeight: TYPO.weight.descStrong, flex: 1, lineHeight: 16 },
  h1: { fontSize: TYPO.size.h1, fontWeight: TYPO.weight.title, letterSpacing: -0.8, marginTop: SPACE.md },
  sub: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.descStrong, opacity: 0.9, marginTop: SPACE.xs },
});
