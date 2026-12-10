// Token tema terpusat untuk gaya Cozy Hand-Drawn Storybook:
// arsitektur 2-lapis (primitif COLORS + semantik SEMANTIC), outline 2px tekan / 1px kartu info,
// skala tipografi & tabular-nums, grid spasi 4/8pt, dan hook Reduce Motion (AccessibilityInfo).
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export const COLORS = {
  ink: '#2B2540',
  cream: '#FFF9EB',
  creamSoft: '#F6EED9',
  creamButton: '#FFF6E0',
  creamShadow: '#D8C79F',
  surfaceMuted: '#EFE6D2',
  surfaceAlt: '#F3EAD4',
  divider: '#DFD4BA',
  track: '#E9DFC8',
  handle: '#C9BFA9',
  switchTrackOff: '#D8CFBC',
  dayDotBg: '#E5DBC2',
  dayDotEmpty: '#9E9689',
  muted: '#4B445C',
  disabledBg: '#E9E4D8',
  disabledShadow: '#CEC7B8',
  disabledFg: '#524B66', // Kontras 6.47:1 pada #E9E4D8
  white: '#FFFFFF',

  orange: '#F59A4A',
  orangeShadow: '#C87227',
  orangeText: '#9E490B', // Kontras 5.86:1 pada #FFF9EB dan 4.92:1 pada #FDE1C8
  orangeSoft: '#FDE1C8',
  orangeBar: '#E07A2E',

  blue: '#6CC4EE',
  blueShadow: '#3D97C4',
  blueText: '#0C6F9E', // Kontras 5.29:1 pada #FFF9EB
  blueSoft: '#D2EEF9',
  blueBar: '#369ED0',
  waterLight: '#8AD4F5',
  waterWave: '#C6ECFC',

  green: '#5E9E45',
  greenText: '#1E6B36', // Kontras 6.23:1 pada #FFF9EB
  greenDark: '#164A25',
  greenBar: '#4E9A54',
  greenSoft: '#C6F1CE',
  greenSoftAlt: '#D5F2DA',
  sage: '#B7E5C0',
  sageShadow: '#7DB889',
  sageSoft: '#E3F6E7',

  purpleText: '#5D4A9A', // Kontras 6.87:1 pada #FFF9EB
  purpleSoft: '#E4DCFA',
  lavender: '#C3AEF5',
  lavenderShadow: '#9279D1',
  periwinkle: '#AAB6F5',
  periwinkleShadow: '#7987CF',
  indigoAccent: '#4D54B8',
  violetAccent: '#7C4CC2',
  sleepBg: '#DCDFF9',
  sleepInk: '#3F4A9C',

  pink: '#F7A8C8',
  pinkShadow: '#CE779B',
  pinkText: '#A83268',
  roseAccent: '#C94B84',
  pinkSoft: '#FCDCE9',
  pinkSoftAlt: '#FAD7E6',
  pinkBar: '#D96496',

  yellow: '#FCE08B',
  yellowShadow: '#CFAF52',
  yellowSoft: '#FCE6A6',
  yellowSoftAlt: '#FDF0C4',
  amberText: '#8A4B00',
  amberDark: '#5C3A00',

  redText: '#A62323', // Kontras 6.93:1 pada #FFF9EB
  redDark: '#7A1D1D',
  redIcon: '#9B1C1C',
  redSoft: '#FAD1D1',
  redSoftBtn: '#F9B8B8',
  offlineIcon: '#FCA5A5',
  coralSoft: '#FCD5BA',
  coralDark: '#6E2B07',

  kibbleDark: '#A45A2A',
  kibbleMid: '#B46938',
  kibbleLight: '#C27438',
  kibbleBorder: '#7C3F19',

  shopActiveBg: '#F3FCEB',
  shopTryBg: '#E9F5FD',

  nightSub: '#E0E7FF',
  nightBtn: '#363A6E',
  overlay: 'rgba(43, 37, 64, 0.5)',
};

// Lapisan token semantik (Surface / Text / Border) untuk konsistensi lintas komponen
export const SEMANTIC = {
  surface: {
    canvas: COLORS.cream,
    card: COLORS.cream,
    subtle: COLORS.creamSoft,
    muted: COLORS.surfaceMuted,
    alt: COLORS.surfaceAlt,
    button: COLORS.creamButton,
    disabled: COLORS.disabledBg,
    danger: COLORS.redSoft,
    success: COLORS.greenSoft,
    warning: COLORS.orangeSoft,
    info: COLORS.blueSoft,
  },
  text: {
    primary: COLORS.ink,
    secondary: COLORS.muted,
    disabled: COLORS.disabledFg,
    inverse: COLORS.white,
    danger: COLORS.redText,
    dangerStrong: COLORS.redDark,
    success: COLORS.greenText,
    warning: COLORS.orangeText,
    info: COLORS.blueText,
  },
  border: {
    interactive: COLORS.ink,
    card: COLORS.ink,
    divider: COLORS.divider,
    danger: COLORS.redText,
    night: COLORS.nightSub,
  },
};

// Outline 2px khusus elemen yang bisa ditekan; 1px untuk kartu & wadah informasi
export const BORDERS = {
  pressable: 2,
  card: 1,
};

export const RADII = {
  sm: 12,
  md: 14,
  lg: 18,
  xl: 20,
  xxl: 24,
  sheet: 28,
  pill: 999,
};

// Skala spasi disiplin kelipatan 4/8pt
export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

// Tipografi terstandar: judul 900, label 700, deskripsi 500–600, ukuran minimal 11px, plus tabular-nums
export const TYPO = {
  size: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 16,
    xl: 18,
    xxl: 20,
    h1: 32,
    hero: 44,
    display: 52,
  },
  weight: {
    title: '900',
    label: '700',
    desc: '500',
    descStrong: '600',
  },
  num: {
    fontVariant: ['tabular-nums'],
  },
};

export const TOUCH = {
  min: 44,
};

// Hook global untuk menghormati pengaturan sistem Reduce Motion (AccessibilityInfo)
export function useReduceMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(v => { if (mounted) setReduced(!!v); })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', v => {
      setReduced(!!v);
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  return reduced;
}

const THEME = { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, TOUCH };
export default THEME;
