// Hati dan kilau yang melayang tiap kali `burst` bertambah.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';

export default function Hearts({ burst }) {
  const [items, setItems] = useState([]);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const emojis = ['💕', '💖', '✨', '💕', '💖'];
    const batch = emojis.map((e, i) => ({
      key: `${burst}-${i}`, e, v: new Animated.Value(0), dx: Math.random() * 120 - 60, left: 40 + Math.random() * 20,
    }));
    setItems(x => [...x, ...batch]);
    batch.forEach(h => Animated.timing(h.v, { toValue: 1, duration: 1200, useNativeDriver: true }).start());
    const t = setTimeout(() => setItems(x => x.filter(i => !batch.includes(i))), 1300);
    return () => clearTimeout(t);
  }, [burst]);

  return (
    <View pointerEvents="none" style={{ height: 0 }}>
      {items.map(h => (
        <Animated.Text
          key={h.key}
          style={{
            position: 'absolute', top: -110, left: `${h.left}%`, fontSize: 20, opacity: h.v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [{ translateX: h.v.interpolate({ inputRange: [0, 1], outputRange: [0, h.dx] }) }, { translateY: h.v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }],
          }}
        >{h.e}</Animated.Text>
      ))}
    </View>
  );
}
