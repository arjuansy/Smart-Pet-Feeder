// Latar pemandangan Pixel-Art (grid 32x32 crispEdges SVG) yang menghormati Reduce Motion.
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect } from 'react-native-svg';
import { BG } from '../data';
import { useReduceMotion } from '../theme';

const Px = ({ x, y, w = 1, h = 1, f }) => (
  <Rect x={x} y={y} width={w} height={h + 0.04} fill={f} shapeRendering="crispEdges" />
);

function DefaultScene({ drift }) {
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={4} y={5} w={5} h={2} f="#FFFFFF" />
          <Px x={5} y={4} w={3} h={1} f="#FFFFFF" />
          <Px x={21} y={7} w={5} h={2} f="#FFFFFF" />
          <Px x={22} y={6} w={3} h={1} f="#FFFFFF" />
        </Svg>
      </Animated.View>
      <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
        <Px x={27} y={2} w={3} h={3} f="#FACC15" />
        <Px x={28} y={3} w={1} h={1} f="#FEF9C3" />
        <Px x={1} y={22} w={5} h={3} f="#4ADE80" />
        <Px x={2} y={21} w={3} h={1} f="#86EFAC" />
        <Px x={26} y={22} w={5} h={3} f="#4ADE80" />
        <Px x={27} y={21} w={3} h={1} f="#86EFAC" />
        <Px x={0} y={24} w={32} h={8} f="#86EFAC" />
        <Px x={0} y={27} w={32} h={5} f="#4ADE80" />
        <Px x={5} y={26} f="#FACC15" />
        <Px x={10} y={28} f="#EC4899" />
        <Px x={22} y={27} f="#FFFFFF" />
        <Px x={26} y={25} f="#FACC15" />
        <Px x={28} y={29} f="#FB7185" />
      </Svg>
    </>
  );
}

function GardenScene({ drift, twinkle }) {
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={3} y={4} w={6} h={2} f="#FFFFFF" />
          <Px x={4} y={3} w={4} h={1} f="#FFFFFF" />
          <Px x={22} y={5} w={6} h={2} f="#FFFFFF" />
          <Px x={23} y={4} w={4} h={1} f="#FFFFFF" />
        </Svg>
      </Animated.View>
      <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
        <Px x={0} y={22} w={32} h={10} f="#86EFAC" />
        <Px x={4} y={21} w={9} h={1} f="#86EFAC" />
        <Px x={19} y={21} w={10} h={1} f="#86EFAC" />
        <Px x={0} y={23} w={32} h={1} f="#D9B382" />
        {[2, 6, 10, 21, 25, 29].map(x => (
          <Px key={x} x={x} y={21} w={1} h={4} f="#B8864B" />
        ))}
        <Px x={2} y={18} w={2} h={7} f="#7C4D2B" />
        <Px x={3} y={18} w={1} h={7} f="#96613A" />
        <Px x={0} y={13} w={7} h={5} f="#16A34A" />
        <Px x={1} y={11} w={5} h={2} f="#22C55E" />
        <Px x={2} y={10} w={3} h={1} f="#4ADE80" />
        <Px x={4} y={14} f="#EF4444" />
        <Px x={2} y={16} f="#EF4444" />
        <Px x={28} y={17} w={2} h={8} f="#7C4D2B" />
        <Px x={28} y={17} w={1} h={8} f="#96613A" />
        <Px x={25} y={12} w={7} h={5} f="#16A34A" />
        <Px x={26} y={10} w={5} h={2} f="#22C55E" />
        <Px x={27} y={9} w={3} h={1} f="#4ADE80" />
        <Px x={28} y={14} f="#FACC15" />
        <Px x={0} y={25} w={32} h={7} f="#22C55E" />
        <Px x={0} y={28} w={32} h={4} f="#16A34A" />
        <Px x={6} y={26} f="#FDE047" />
        <Px x={11} y={28} f="#EC4899" />
        <Px x={20} y={27} f="#FFFFFF" />
        <Px x={25} y={26} f="#FDE047" />
        <Px x={27} y={29} f="#FB7185" />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: twinkle }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={9} y={9} f="#FDE047" />
          <Px x={10} y={10} f="#F59E0B" />
          <Px x={22} y={11} f="#F472B6" />
          <Px x={23} y={10} f="#EC4899" />
        </Svg>
      </Animated.View>
    </>
  );
}

function SunsetScene({ twinkle }) {
  return (
    <>
      <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
        <Px x={11} y={15} w={10} h={8} f="#FEF08A" />
        <Px x={12} y={14} w={8} h={1} f="#FEF08A" />
        <Px x={13} y={13} w={6} h={1} f="#FDE047" />
        <Px x={3} y={9} w={7} h={2} f="#FDBA74" />
        <Px x={22} y={8} w={7} h={2} f="#FDA4AF" />
        <Px x={0} y={21} w={32} h={11} f="#6D286B" />
        <Px x={2} y={19} w={8} h={2} f="#6D286B" />
        <Px x={4} y={18} w={4} h={1} f="#6D286B" />
        <Px x={21} y={19} w={9} h={2} f="#6D286B" />
        <Px x={23} y={17} w={5} h={2} f="#6D286B" />
        <Px x={2} y={14} w={1} h={9} f="#3B154A" />
        <Px x={1} y={16} w={3} h={5} f="#3B154A" />
        <Px x={0} y={19} w={5} h={4} f="#3B154A" />
        <Px x={29} y={15} w={1} h={8} f="#3B154A" />
        <Px x={28} y={17} w={3} h={5} f="#3B154A" />
        <Px x={27} y={20} w={5} h={3} f="#3B154A" />
        <Px x={0} y={25} w={32} h={7} f="#3B154A" />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: twinkle }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={7} y={4} f="#FEF9C3" />
          <Px x={24} y={5} f="#FEF9C3" />
          <Px x={16} y={3} f="#FFFFFF" />
          <Px x={6} y={23} f="#FDE047" />
          <Px x={25} y={24} f="#FDE047" />
          <Px x={10} y={27} f="#FACC15" />
        </Svg>
      </Animated.View>
    </>
  );
}

function SpaceScene({ twinkle }) {
  return (
    <>
      <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
        <Px x={4} y={6} w={4} h={4} f="#F59E0B" />
        <Px x={5} y={6} w={2} h={1} f="#FDE047" />
        <Px x={2} y={8} w={8} h={1} f="#FDE68A" />
        <Px x={25} y={5} w={3} h={4} f="#FEF08A" />
        <Px x={24} y={6} w={1} h={2} f="#FEF08A" />
        <Px x={26} y={6} w={2} h={2} f="#1E1B4B" />
        <Px x={26} y={16} w={3} h={3} f="#EC4899" />
        <Px x={27} y={16} f="#F9A8D4" />
        <Px x={0} y={26} w={32} h={6} f="#312E81" />
        <Px x={5} y={25} w={22} h={1} f="#4338CA" />
        <Px x={7} y={28} w={3} h={1} f="#1E1B4B" />
        <Px x={21} y={29} w={4} h={1} f="#1E1B4B" />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: twinkle }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={11} y={4} f="#FFFFFF" />
          <Px x={18} y={6} f="#38BDF8" />
          <Px x={3} y={14} f="#FEF08A" />
          <Px x={28} y={12} f="#FFFFFF" />
          <Px x={6} y={20} f="#C4B5FD" />
          <Px x={25} y={22} f="#FEF08A" />
          <Px x={15} y={3} f="#FDE047" />
          <Px x={12} y={8} f="#38BDF8" />
          <Px x={13} y={7} f="#BAE6FD" />
          <Px x={14} y={6} f="#FFFFFF" />
        </Svg>
      </Animated.View>
    </>
  );
}

function BeachScene({ drift }) {
  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: drift }] }]}>
        <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
          <Px x={12} y={4} w={6} h={2} f="#FFFFFF" />
          <Px x={13} y={3} w={4} h={1} f="#FFFFFF" />
        </Svg>
      </Animated.View>
      <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
        <Px x={25} y={4} w={4} h={4} f="#FDE047" />
        <Px x={26} y={5} w={2} h={2} f="#FEF9C3" />
        <Px x={0} y={20} w={32} h={5} f="#0284C7" />
        <Px x={0} y={21} w={32} h={1} f="#38BDF8" />
        <Px x={4} y={24} w={7} h={1} f="#E0F2FE" />
        <Px x={18} y={24} w={9} h={1} f="#E0F2FE" />
        <Px x={0} y={25} w={32} h={7} f="#FDE047" />
        <Px x={0} y={28} w={32} h={4} f="#F59E0B" />
        <Px x={3} y={15} w={2} h={11} f="#92400E" />
        <Px x={4} y={13} w={2} h={3} f="#B45309" />
        <Px x={0} y={11} w={5} h={2} f="#16A34A" />
        <Px x={5} y={10} w={5} h={2} f="#22C55E" />
        <Px x={2} y={9} w={4} h={2} f="#4ADE80" />
        <Px x={4} y={13} w={1} h={1} f="#78350F" />
        <Px x={25} y={25} w={3} h={3} f="#EF4444" />
        <Px x={26} y={25} w={1} h={3} f="#FFFFFF" />
        <Px x={27} y={26} w={1} h={1} f="#38BDF8" />
        <Px x={8} y={28} f="#EC4899" />
        <Px x={9} y={27} f="#EC4899" />
      </Svg>
    </>
  );
}

function RoomScene() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 32 32" preserveAspectRatio="xMidYMid slice">
      {[4, 12, 20, 28].map(x => (
        <Px key={x} x={x} y={0} w={1} h={24} f="rgba(255,255,255,0.45)" />
      ))}
      <Px x={2} y={5} w={7} h={8} f="#B45309" />
      <Px x={3} y={6} w={5} h={6} f="#38BDF8" />
      <Px x={4} y={8} w={3} h={1} f="#FFFFFF" />
      <Px x={5} y={6} w={1} h={6} f="#B45309" />
      <Px x={3} y={9} w={5} h={1} f="#B45309" />
      <Px x={15} y={4} w={3} h={3} f="#F59E0B" />
      <Px x={16} y={5} f="#FFFFFF" />
      <Px x={23} y={11} w={7} h={1} f="#92400E" />
      <Px x={25} y={8} w={3} h={3} f="#EA580C" />
      <Px x={24} y={6} w={5} h={2} f="#16A34A" />
      <Px x={25} y={5} w={3} h={1} f="#4ADE80" />
      <Px x={0} y={24} w={32} h={1} f="#D97706" />
      <Px x={0} y={25} w={32} h={7} f="#F59E0B" />
      <Px x={0} y={28} w={32} h={1} f="#B45309" />
      <Px x={6} y={27} w={20} h={4} f="#EC4899" />
      <Px x={8} y={28} w={16} h={2} f="#F472B6" />
    </Svg>
  );
}

const PetBackdrop = React.memo(function PetBackdrop({ bgKey = '', still = false }) {
  const reducedMotion = useReduceMotion();
  const isStill = still || reducedMotion;
  const drift = useRef(new Animated.Value(0)).current;
  const twinkle = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (isStill) {
      drift.setValue(0);
      twinkle.setValue(0.85);
      return undefined;
    }
    const d = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, { toValue: 4, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(drift, { toValue: -3, duration: 3400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    const t = Animated.loop(
      Animated.sequence([
        Animated.timing(twinkle, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        Animated.timing(twinkle, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ]),
    );
    d.start();
    t.start();
    return () => { d.stop(); t.stop(); };
  }, [isStill, drift, twinkle]);

  const colors = BG[bgKey] || ['#7DD3FC', '#E0F7FA'];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={colors} style={StyleSheet.absoluteFill} />
      {bgKey === 'garden' ? (
        <GardenScene drift={drift} twinkle={twinkle} />
      ) : bgKey === 'sunset' ? (
        <SunsetScene twinkle={twinkle} />
      ) : bgKey === 'space' ? (
        <SpaceScene twinkle={twinkle} />
      ) : bgKey === 'beach' ? (
        <BeachScene drift={drift} />
      ) : bgKey === 'room' ? (
        <RoomScene />
      ) : (
        <DefaultScene drift={drift} />
      )}
    </View>
  );
});

export default PetBackdrop;
