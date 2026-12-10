// Avatar pixel-art dengan rangkaian 10 pose hidup otonom (Diam, Kedip, Jalan, Lompat, Lambai,
// Tidur + Zzz, Sayang, Makan, Minum, dan Lapar). Menghormati Reduce Motion (AccessibilityInfo).
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { COLORS, BORDERS, RADII, TYPO, useReduceMotion } from '../theme';
import PetBody from './PetBody';
import PetBackdrop from './PetBackdrop';

function SleepZzz({ active, reduced }) {
  const zs = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (!active || reduced) return undefined;
    const anims = zs.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 520),
          Animated.timing(v, { toValue: 1, duration: 1550, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ),
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, [active, reduced, zs]);

  if (!active || reduced) return null;
  const labels = ['z', 'Z', 'Z'];
  return (
    <View pointerEvents="none" style={styles.zzzWrap}>
      {zs.map((v, i) => (
        <Animated.Text
          key={`z-${i}`}
          style={{
            position: 'absolute',
            fontSize: 13 + i * 3,
            fontWeight: TYPO.weight.title,
            color: '#3F4A9C',
            textShadowColor: COLORS.white,
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 3,
            opacity: v.interpolate({ inputRange: [0, 0.2, 0.85, 1], outputRange: [0, 1, 0.8, 0] }),
            transform: [
              { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -38] }) },
              { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 14 + i * 5] }) },
            ],
          }}
        >
          {labels[i]}
        </Animated.Text>
      ))}
    </View>
  );
}

const PetAvatar = React.memo(function PetAvatar({
  pet,
  mood = 'happy',
  size = 156,
  wide = false,
  onPress,
  wig = 0,
  playTrigger = 0,
  sleeping = false,
  still = false,
  poseOverride = null,
}) {
  const reducedMotion = useReduceMotion();
  const effectiveStill = still || reducedMotion;

  const posX = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const jumpY = useRef(new Animated.Value(0)).current;
  const rot = useRef(new Animated.Value(0)).current;
  const scaleY = useRef(new Animated.Value(1)).current;
  const scaleX = useRef(new Animated.Value(1)).current;

  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const [pose, setPose] = useState('idle');
  const [facing, setFacing] = useState(1);

  const isCat = pet.type === 'cat';
  const curX = useRef(0);

  // Sinkronkan mode tidur & mood lapar/sayang
  useEffect(() => {
    if (sleeping) {
      setPose('sleep');
    } else if (pose === 'sleep') {
      setPose('idle');
    }
  }, [sleeping]); // eslint-disable-line react-hooks/exhaustive-deps

  const activePose = poseOverride
    || (sleeping ? 'sleep'
      : pose === 'jump' || pose === 'walk' || pose === 'wave' || pose === 'eat' || pose === 'drink'
        ? pose
        : mood === 'love'
          ? 'love'
          : mood === 'hungry'
            ? 'hungry'
            : blink
              ? 'blink'
              : 'idle');

  // 1. Siklus 4-frame ekor & langkah kaki (mati saat Reduce Motion aktif)
  useEffect(() => {
    if (effectiveStill) { setFrame(0); return undefined; }
    const ms =
      activePose === 'walk'
        ? 240
        : activePose === 'wave' || activePose === 'jump' || activePose === 'eat' || activePose === 'drink'
          ? 280
          : activePose === 'sleep'
            ? 950
            : mood === 'love'
              ? 280
              : isCat
                ? 500
                : 350;
    const id = setInterval(() => setFrame(f => (f + 1) % 4), ms);
    return () => clearInterval(id);
  }, [effectiveStill, activePose, mood, isCat]);

  // 2. Kedip mata natural (pose Kedip)
  useEffect(() => {
    if (effectiveStill || mood === 'love' || activePose === 'sleep' || activePose === 'jump') {
      setBlink(false);
      return undefined;
    }
    let t1;
    let t2;
    const schedule = () => {
      const wait = 2500 + Math.round(Math.random() * 1900);
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => {
          setBlink(false);
          schedule();
        }, 160);
      }, wait);
    };
    schedule();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [effectiveStill, mood, activePose]);

  // 3. Perilaku hidup otonom di panggung panoramik (Jalan, Lambai, Makan, Minum, Diam)
  useEffect(() => {
    if (effectiveStill || !wide || sleeping || poseOverride || mood === 'hungry' || mood === 'thirsty') {
      if (effectiveStill) {
        curX.current = 0;
        posX.setValue(0);
      }
      return undefined;
    }
    let alive = true;
    let timer;

    const nextAct = () => {
      if (!alive) return;
      const roll = Math.random();
      if (roll < 0.42) {
        const target = Math.round((Math.random() * 96) - 48);
        if (Math.abs(target - curX.current) > 12) {
          setFacing(target < curX.current ? -1 : 1);
          setPose('walk');
          const dist = Math.abs(target - curX.current);
          const dur = Math.max(700, dist * 16);
          Animated.timing(posX, {
            toValue: target,
            duration: dur,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (!alive || !finished) return;
            curX.current = target;
            setPose('idle');
            timer = setTimeout(nextAct, 2600 + Math.round(Math.random() * 1800));
          });
          return;
        }
      } else if (roll < 0.68) {
        setFacing(1);
        setPose('wave');
        timer = setTimeout(() => {
          if (!alive) return;
          setPose('idle');
          timer = setTimeout(nextAct, 2800 + Math.round(Math.random() * 1600));
        }, 1450);
        return;
      } else if (roll < 0.82 && (pet.bowl || 0) >= 20) {
        setFacing(1);
        setPose('eat');
        timer = setTimeout(() => {
          if (!alive) return;
          setPose('idle');
          timer = setTimeout(nextAct, 3200 + Math.round(Math.random() * 1800));
        }, 1900);
        return;
      } else if (roll < 0.92 && (pet.bw || 0) >= 25) {
        setFacing(1);
        setPose('drink');
        timer = setTimeout(() => {
          if (!alive) return;
          setPose('idle');
          timer = setTimeout(nextAct, 3200 + Math.round(Math.random() * 1800));
        }, 1900);
        return;
      }
      timer = setTimeout(nextAct, 2800 + Math.round(Math.random() * 1600));
    };

    timer = setTimeout(nextAct, 2400);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [effectiveStill, wide, sleeping, poseOverride, mood, posX, pet.bowl, pet.bw]);

  // 4. Animasi napas / langkah / tidur / makan (mati saat Reduce Motion aktif)
  useEffect(() => {
    if (effectiveStill) {
      bob.setValue(0);
      scaleX.setValue(1);
      scaleY.setValue(1);
      return undefined;
    }

    let anim;
    if (activePose === 'sleep') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(scaleY, { toValue: 1.03, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(scaleX, { toValue: 0.98, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(scaleY, { toValue: 0.96, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(scaleX, { toValue: 1.03, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ]),
        ]),
      );
    } else if (activePose === 'walk') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: -5, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 160, easing: Easing.in(Easing.quad), useNativeDriver: true }),
        ]),
      );
    } else if (activePose === 'eat' || activePose === 'drink') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: 3, duration: 240, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 240, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      );
    } else if (mood === 'hungry') {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: -3, duration: 200, useNativeDriver: true }),
          Animated.timing(bob, { toValue: 1, duration: 170, useNativeDriver: true }),
          Animated.timing(bob, { toValue: -2, duration: 190, useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 550, useNativeDriver: true }),
        ]),
      );
    } else if (!isCat) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(bob, { toValue: -6, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(scaleY, { toValue: 1.04, duration: 380, useNativeDriver: true }),
            Animated.timing(scaleX, { toValue: 0.97, duration: 380, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(bob, { toValue: 0, duration: 340, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.timing(scaleY, { toValue: 0.96, duration: 160, useNativeDriver: true }),
            Animated.timing(scaleX, { toValue: 1.03, duration: 160, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(scaleY, { toValue: 1, duration: 200, useNativeDriver: true }),
            Animated.timing(scaleX, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]),
          Animated.delay(300),
        ]),
      );
    } else {
      anim = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(bob, { toValue: -3, duration: 1150, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(scaleY, { toValue: 1.02, duration: 1150, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(bob, { toValue: 0, duration: 1150, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(scaleY, { toValue: 0.99, duration: 1150, useNativeDriver: true }),
          ]),
        ]),
      );
    }

    anim.start();
    return () => anim.stop();
  }, [effectiveStill, activePose, isCat, mood, bob, scaleX, scaleY]);

  // 5. Reaksi elus (Sayang)
  useEffect(() => {
    if (!wig || reducedMotion) return;
    rot.setValue(0);
    Animated.sequence([
      Animated.timing(rot, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(rot, { toValue: -1, duration: 90, useNativeDriver: true }),
      Animated.timing(rot, { toValue: 0.6, duration: 80, useNativeDriver: true }),
      Animated.timing(rot, { toValue: 0, duration: 90, useNativeDriver: true }),
    ]).start();
  }, [wig, reducedMotion, rot]);

  // 6. Reaksi lompat (Lompat)
  useEffect(() => {
    if (!playTrigger) return;
    if (reducedMotion) {
      setPose('jump');
      const id = setTimeout(() => setPose(sleeping ? 'sleep' : 'idle'), 450);
      return () => clearTimeout(id);
    }
    setPose('jump');
    jumpY.setValue(0);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleY, { toValue: 0.88, duration: 100, useNativeDriver: true }),
        Animated.timing(scaleX, { toValue: 1.1, duration: 100, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(jumpY, { toValue: -28, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(scaleY, { toValue: 1.08, duration: 200, useNativeDriver: true }),
        Animated.timing(scaleX, { toValue: 0.94, duration: 200, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.spring(jumpY, { toValue: 0, friction: 4.5, tension: 110, useNativeDriver: true }),
        Animated.spring(scaleY, { toValue: 1, friction: 5, useNativeDriver: true }),
        Animated.spring(scaleX, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]),
    ]).start(() => {
      setPose(sleeping ? 'sleep' : 'idle');
    });
    return undefined;
  }, [playTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

  const rotate = rot.interpolate({ inputRange: [-1, 1], outputRange: ['-8deg', '8deg'] });
  const totalY = Animated.add(bob, jumpY);
  const shadowScale = jumpY.interpolate({ inputRange: [-30, 0], outputRange: [0.65, 1], extrapolate: 'clamp' });
  const shadowOpacity = jumpY.interpolate({ inputRange: [-30, 0], outputRange: [0.1, 0.28], extrapolate: 'clamp' });
  const stageBorderWidth = onPress ? BORDERS.pressable : BORDERS.card;

  if (wide) {
    return (
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'button' : 'image'}
        accessibilityLabel={`Sayangi ${pet.name}`}
        style={styles.wideWrap}
      >
        <View style={[styles.wideStage, { borderWidth: stageBorderWidth }]}>
          <PetBackdrop bgKey={pet.eq?.bg || ''} still={effectiveStill} />
          <View style={styles.wideInner}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.groundShadow,
                {
                  opacity: shadowOpacity,
                  transform: [{ translateX: posX }, { scaleX: shadowScale }],
                },
              ]}
            />
            <Animated.View
              style={{
                transform: [
                  { translateX: posX },
                  { translateY: totalY },
                  { rotate },
                  { scaleX: Animated.multiply(scaleX, facing) },
                  { scaleY },
                ],
              }}
            >
              <PetBody
                type={pet.type}
                breed={pet.breed}
                size={168}
                mood={mood}
                eq={pet.eq}
                frame={frame}
                blink={blink}
                pose={activePose}
                shadow={false}
              />
            </Animated.View>
            <Animated.View style={{ position: 'absolute', bottom: 130, transform: [{ translateX: posX }] }}>
              <SleepZzz active={activePose === 'sleep'} reduced={reducedMotion} />
            </Animated.View>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'image'}
      accessibilityLabel={`Sayangi ${pet.name}`}
      style={styles.wrap}
    >
      <View
        style={[
          styles.halo,
          {
            width: size + 14,
            height: size + 14,
            borderRadius: (size + 14) / 2,
            borderWidth: stageBorderWidth,
          },
        ]}
      >
        <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
          <PetBackdrop bgKey={pet.eq?.bg || ''} still={effectiveStill} />
          <Animated.View
            style={[
              styles.inner,
              { transform: [{ translateY: bob }, { rotate }, { scaleX }, { scaleY }] },
            ]}
          >
            <PetBody
              type={pet.type}
              breed={pet.breed}
              size={size * 0.86}
              mood={mood}
              eq={pet.eq}
              frame={frame}
              blink={blink}
              pose={activePose}
            />
          </Animated.View>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
  wideWrap: { width: '100%' },
  wideStage: {
    width: '100%',
    height: 224,
    borderRadius: RADII.xxl,
    overflow: 'hidden',
    borderWidth: BORDERS.pressable,
    borderColor: COLORS.ink,
  },
  wideInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 16,
  },
  groundShadow: {
    position: 'absolute',
    bottom: 22,
    width: 82,
    height: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.ink,
  },
  zzzWrap: { width: 30, height: 30, marginLeft: 44 },
  halo: {
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: BORDERS.card,
    borderColor: COLORS.ink,
  },
  circle: {
    overflow: 'hidden',
    borderWidth: BORDERS.card,
    borderColor: COLORS.ink,
  },
  inner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },
});

export default PetAvatar;
