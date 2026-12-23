// Komponen tombol reusable bergaya cozy hand-drawn 2D dengan outline 2px (elemen tekan),
// token terpusat dari theme.js, kontras >= 4.5:1, dan menghormati Reduce Motion.
import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, SEMANTIC, BORDERS, RADII, SPACE, TYPO, useReduceMotion } from '../theme';
import { Icon } from './Icons';
import { playSfx } from '../audio';

const TONES = {
  orange:     { bg: COLORS.orange, shadow: COLORS.orangeShadow, text: COLORS.ink, icon: COLORS.ink },
  blue:       { bg: COLORS.blue, shadow: COLORS.blueShadow, text: COLORS.ink, icon: COLORS.ink },
  pink:       { bg: COLORS.pink, shadow: COLORS.pinkShadow, text: COLORS.ink, icon: COLORS.ink },
  lavender:   { bg: COLORS.lavender, shadow: COLORS.lavenderShadow, text: COLORS.ink, icon: COLORS.ink },
  periwinkle: { bg: COLORS.periwinkle, shadow: COLORS.periwinkleShadow, text: COLORS.ink, icon: COLORS.ink },
  sage:       { bg: COLORS.sage, shadow: COLORS.sageShadow, text: COLORS.ink, icon: COLORS.ink },
  yellow:     { bg: COLORS.yellow, shadow: COLORS.yellowShadow, text: COLORS.ink, icon: COLORS.ink },
  cream:      { bg: COLORS.creamButton, shadow: COLORS.creamShadow, text: COLORS.ink, icon: COLORS.ink },
};

const VARIANT_HEIGHT = {
  primary: 56,
  secondary: 48,
  tertiary: 44,
};

const VARIANT_DEFAULT_TONE = {
  primary: 'orange',
  secondary: 'pink',
  tertiary: 'cream',
};

const GameButton = React.memo(function GameButton({
  variant = 'primary',
  tone,
  icon,
  iconColor,
  rightIcon,
  rightIconColor,
  children,
  onPress,
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}) {
  const reducedMotion = useReduceMotion();
  const pressY = useRef(new Animated.Value(0)).current;
  const height = VARIANT_HEIGHT[variant] || 56;
  const palette = TONES[tone || VARIANT_DEFAULT_TONE[variant]] || TONES.orange;
  const isDisabled = disabled || loading;

  const bg = isDisabled && !loading ? SEMANTIC.surface.disabled : palette.bg;
  const shadowBg = isDisabled && !loading ? COLORS.disabledShadow : palette.shadow;
  const fg = isDisabled && !loading ? SEMANTIC.text.disabled : palette.text;
  const resolvedIconColor = isDisabled && !loading ? SEMANTIC.text.disabled : (iconColor || palette.icon);
  const resolvedRightIconColor = isDisabled && !loading ? SEMANTIC.text.disabled : (rightIconColor || palette.icon);
  const resolvedA11yLabel = accessibilityLabel || (typeof children === 'string' ? children : undefined);

  const handlePressIn = () => {
    if (isDisabled) return;
    if (reducedMotion) {
      pressY.setValue(3);
    } else {
      Animated.timing(pressY, {
        toValue: 3,
        duration: 55,
        useNativeDriver: true,
      }).start();
    }
    playSfx('tap');
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) { /* abaikan di web/emulator tanpa haptic */ }
  };

  const handlePressOut = () => {
    if (reducedMotion) {
      pressY.setValue(0);
    } else {
      Animated.spring(pressY, {
        toValue: 0,
        speed: 32,
        bounciness: 6,
        useNativeDriver: true,
      }).start();
    }
  };

  const fontSize = variant === 'primary' ? TYPO.size.lg : variant === 'secondary' ? TYPO.size.base : TYPO.size.sm;
  const iconSize = variant === 'primary' ? 18 : variant === 'secondary' ? 16 : 15;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={resolvedA11yLabel}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      style={[styles.wrap, { height: height + 4 }, style]}
    >
      <View
        pointerEvents="none"
        style={[
          styles.shadowLayer,
          { height, backgroundColor: shadowBg },
        ]}
      />

      <Animated.View
        style={[
          styles.face,
          {
            height,
            backgroundColor: bg,
            transform: [{ translateY: isDisabled && !loading ? 2 : pressY }],
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.ink} />
        ) : (
          <>
            {icon ? <Icon name={icon} size={iconSize} color={resolvedIconColor} strokeWidth={2.3} /> : null}
            <Text style={[styles.label, { color: fg, fontSize }]} numberOfLines={1}>
              {children}
            </Text>
            {rightIcon ? (
              <Icon
                name={rightIcon}
                size={Math.max(13, iconSize - 2)}
                color={resolvedRightIconColor}
                strokeWidth={2.6}
              />
            ) : null}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
});

export default GameButton;

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    justifyContent: 'flex-start',
  },
  shadowLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    borderRadius: RADII.lg,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
  },
  face: {
    width: '100%',
    borderRadius: RADII.lg,
    borderWidth: BORDERS.pressable,
    borderColor: SEMANTIC.border.interactive,
    paddingHorizontal: SPACE.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
  },
  label: {
    fontWeight: TYPO.weight.label,
    letterSpacing: 0.15,
  },
});
