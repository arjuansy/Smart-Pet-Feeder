// Partikel hati & kilau pixel-art SVG yang melayang saat avatar disayang.
// Menghormati pengaturan Reduce Motion (AccessibilityInfo) dan membersihkan timer secara aman.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useReduceMotion } from '../theme';

const HEART_PX = [
  '.OO.OO.',
  'OORORRO',
  'ORWROOO',
  'ORRRRRO',
  '.ORRRO.',
  '..ORO..',
  '...O...',
];

const SPARK_PX = [
  '...Y...',
  '...Y...',
  '..YOY..',
  'YYOWOYY',
  '..YOY..',
  '...Y...',
  '...Y...',
];

function PixelGlyph({ kind, size = 18 }) {
  const grid = kind === 'spark' ? SPARK_PX : HEART_PX;
  const colors = kind === 'spark'
    ? { Y: '#FACC15', O: '#F59E0B', W: '#FFFFFF' }
    : kind === 'pink'
      ? { O: '#9F1239', R: '#FB7185', W: '#FFE4E6' }
      : { O: '#881337', R: '#F43F5E', W: '#FFFFFF' };

  const rects = [];
  grid.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const f = colors[row[x]];
      if (f) rects.push(<Rect key={`${x}-${y}`} x={x} y={y} width={1} height={1.04} fill={f} shapeRendering="crispEdges" />);
    }
  });

  return (
    <Svg width={size} height={size} viewBox="0 0 7 7">
      {rects}
    </Svg>
  );
}

export default function Hearts({ burst }) {
  const reducedMotion = useReduceMotion();
  const [items, setItems] = useState([]);
  const first = useRef(true);
  const timers = useRef(new Set());

  // Bersihkan semua timer saat komponen unmount
  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach(id => clearTimeout(id));
      active.clear();
    };
  }, []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (reducedMotion) return;

    const kinds = ['red', 'pink', 'spark', 'red', 'spark'];
    const batch = kinds.map((kind, i) => ({
      key: `${burst}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      kind,
      size: kind === 'spark' ? 16 : 19,
      v: new Animated.Value(0),
      dx: (i - 2) * 26 + (Math.random() * 18 - 9),
      left: 44 + (Math.random() * 12 - 6),
    }));

    setItems(prev => [...prev.slice(-15), ...batch]);
    batch.forEach((h, i) => {
      Animated.timing(h.v, {
        toValue: 1,
        duration: 1050 + i * 70,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    });

    const keys = new Set(batch.map(b => b.key));
    const id = setTimeout(() => {
      timers.current.delete(id);
      setItems(prev => prev.filter(item => !keys.has(item.key)));
    }, 1450);
    timers.current.add(id);
  }, [burst, reducedMotion]);

  if (reducedMotion || items.length === 0) return null;

  return (
    <View pointerEvents="none" style={styles.wrap}>
      {items.map(h => (
        <Animated.View
          key={h.key}
          style={{
            position: 'absolute',
            top: -125,
            left: `${h.left}%`,
            opacity: h.v.interpolate({ inputRange: [0, 0.2, 0.85, 1], outputRange: [0, 1, 0.9, 0] }),
            transform: [
              { translateX: h.v.interpolate({ inputRange: [0, 1], outputRange: [0, h.dx] }) },
              { translateY: h.v.interpolate({ inputRange: [0, 1], outputRange: [0, -76] }) },
              { scale: h.v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.5, 1.15, 0.85] }) },
            ],
          }}
        >
          <PixelGlyph kind={h.kind} size={h.size} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 0, width: '100%' },
});
