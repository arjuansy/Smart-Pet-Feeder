// Smart Pet Feeder — Aplikasi Mobile (Expo / React Native)
// Desain: Cozy Hand-Drawn Storybook + Token Terpusat (theme.js) + Sinkronisasi StatusBar Mode Malam
import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/store';
import { TABS, THEMES } from './src/data';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO } from './src/theme';
import { Icon } from './src/components/Icons';

import Home from './src/screens/Home';
import Feed from './src/screens/Feed';
import Water from './src/screens/Water';
import Schedule from './src/screens/Schedule';
import Log from './src/screens/Log';
import CardScreen from './src/screens/Card';
import Week from './src/screens/Week';
import Shop from './src/screens/Shop';

const TAB_PASTEL = {
  home:  { activeBg: COLORS.sage, softBg: COLORS.sageSoft, ic: COLORS.greenText },
  feed:  { activeBg: COLORS.orange, softBg: COLORS.orangeSoft, ic: COLORS.orangeText },
  water: { activeBg: COLORS.blue, softBg: COLORS.blueSoft, ic: COLORS.blueText },
  sched: { activeBg: COLORS.yellow, softBg: COLORS.yellowSoftAlt, ic: COLORS.amberText },
  log:   { activeBg: COLORS.lavender, softBg: COLORS.purpleSoft, ic: COLORS.purpleText },
};

const SCREENS = {
  home: Home,
  feed: Feed,
  water: Water,
  sched: Schedule,
  log: Log,
  card: CardScreen,
  week: Week,
  shop: Shop,
};

function FloatingTabs({ route, go }) {
  const ins = useSafeAreaInsets();
  const showTabs = ['home', 'feed', 'water', 'sched', 'log'].includes(route);
  if (!showTabs) return null;

  return (
    <View style={[styles.tabWrap, { bottom: Math.max(SPACE.md, ins.bottom + SPACE.sm) }]}>
      <View style={styles.tabBar}>
        {TABS.map(([key, label, iconName]) => {
          const active = route === key;
          const tp = TAB_PASTEL[key] || TAB_PASTEL.home;
          return (
            <Pressable
              key={key}
              onPress={() => go(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={label}
              style={({ pressed }) => [
                styles.tabPress,
                pressed && { opacity: 0.85, transform: [{ translateY: 1 }] },
              ]}
            >
              <View
                style={[
                  styles.tabItem,
                  active && [styles.tabItemActive, { backgroundColor: tp.activeBg }],
                ]}
              >
                <View style={[styles.tabIconPill, !active && { backgroundColor: tp.softBg }]}>
                  <Icon
                    name={iconName}
                    size={active ? 18 : 16}
                    color={active ? SEMANTIC.text.primary : tp.ic}
                    strokeWidth={2.4}
                  />
                </View>
                <Text
                  style={[styles.tabLabel, active ? styles.tabLabelActive : { color: SEMANTIC.text.secondary }]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ToastBanner() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  if (!app || !app.msg) return null;
  return (
    <View pointerEvents="none" style={[styles.toastWrap, { top: ins.top + 56 }]}>
      <View style={styles.toast}>
        <Icon name="sparkle" size={14} color={COLORS.yellow} />
        <Text style={styles.toastText}>{app.msg}</Text>
      </View>
    </View>
  );
}

function Shell() {
  const app = useApp();
  const [route, setRoute] = useState('home');

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route !== 'home') {
        setRoute('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [route]);

  if (!app) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Memuat Smart Pet Feeder...</Text>
      </View>
    );
  }

  const ActiveScreen = SCREENS[route] || Home;
  const env = app.S.envCfg || { mode: 'day', weather: 'clear' };
  const hour = new Date().getHours();
  const isDark =
    !!THEMES[route]?.dark ||
    env.mode === 'night' ||
    (env.mode === 'auto' && (hour < 6 || hour >= 18));

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ActiveScreen go={setRoute} />
      <ToastBanner />
      <FloatingTabs route={route} go={setRoute} />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: SEMANTIC.surface.canvas },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SEMANTIC.surface.canvas,
  },
  loadingText: { fontSize: TYPO.size.base, fontWeight: TYPO.weight.label, color: SEMANTIC.text.primary },
  tabWrap: {
    position: 'absolute',
    left: SPACE.lg,
    right: SPACE.lg,
    alignItems: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: SEMANTIC.surface.card,
    borderRadius: RADII.xxl,
    padding: SPACE.sm,
    gap: SPACE.xs,
    width: '100%',
    borderWidth: BORDERS.card,
    borderColor: SEMANTIC.border.card,
  },
  tabPress: { flex: 1 },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACE.xs,
    paddingHorizontal: SPACE.xs,
    borderRadius: RADII.lg,
    gap: SPACE.xs,
    minHeight: 54,
    borderWidth: BORDERS.pressable,
    borderColor: 'transparent',
  },
  tabItemActive: {
    borderColor: SEMANTIC.border.interactive,
  },
  tabIconPill: {
    width: 30,
    height: 24,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.label },
  tabLabelActive: { fontSize: TYPO.size.xs, fontWeight: TYPO.weight.title, color: SEMANTIC.text.primary },
  toastWrap: {
    position: 'absolute',
    left: SPACE.lg,
    right: SPACE.lg,
    alignItems: 'center',
    zIndex: 50,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    backgroundColor: COLORS.ink,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADII.lg,
    borderWidth: BORDERS.card,
    borderColor: COLORS.cream,
    maxWidth: '100%',
  },
  toastText: {
    color: SEMANTIC.text.inverse,
    fontSize: TYPO.size.sm,
    fontWeight: TYPO.weight.descStrong,
    flexShrink: 1,
  },
});