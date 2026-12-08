// Lingkaran avatar: latar aksesori, animasi naik-turun, dan goyang saat disayang.
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PetFace from './PetFace';
import { BG } from '../data';

export default function PetAvatar({ pet, mood, size = 150, onPress, wig = 0, still }) {
  const bob = useRef(new Animated.Value(0)).current;
  const rot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (still) return undefined;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: -8, duration: 1200, useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1200, useNativeDriver: true }),
    ]));
    a.start();
    return () => a.stop();
  }, [still, bob]);

  useEffect(() => {
    if (!wig) return;
    rot.setValue(0);
    Animated.sequence([1, -1, 0.6, 0].map(v => Animated.timing(rot, { toValue: v, duration: 100, useNativeDriver: true }))).start();
  }, [wig, rot]);

  const rotate = rot.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });
  const bg = BG[pet.eq.bg];
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityLabel={`Sayangi ${pet.name}`}>
      <Animated.View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignSelf: 'center', transform: [{ translateY: bob }, { rotate }] }}>
        {bg
          ? <LinearGradient colors={bg} style={StyleSheet.absoluteFill} />
          : <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.6)' }]} />}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <PetFace type={pet.type} breed={pet.breed} size={size * 0.75} mood={mood} eq={pet.eq} />
        </View>
      </Animated.View>
    </Pressable>
  );
}
