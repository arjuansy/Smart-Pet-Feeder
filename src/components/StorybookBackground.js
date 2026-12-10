// Komponen Background SVG Bergaya Gambar Tangan (Children's Storybook 2D)
// Menghormati Reduce Motion (AccessibilityInfo) dengan mematikan animasi hujan/salju berulang.
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect, Line, Circle, G } from 'react-native-svg';
import { useReduceMotion } from '../theme';

const INK = '#2B3028';

const THEME_PALETTES = {
  home: {
    day:   { sky: '#9DBDF5', bush: '#5E9E45', lawn: '#A8CC4A', yard: '#DCE89B', fence: '#5C6458' },
    night: { sky: '#242958', bush: '#2C4E38', lawn: '#3A5934', yard: '#4B6945', fence: '#8A96A8' },
  },
  feed: {
    day:   { sky: '#A6C8F7', bush: '#5E9E45', lawn: '#A8CC4A', yard: '#C79663', fence: '#5C5044' },
    night: { sky: '#25244F', bush: '#2E4C36', lawn: '#395532', yard: '#664935', fence: '#8D8696' },
  },
  water: {
    day:   { sky: '#94CCF5', bush: '#539A52', lawn: '#9ECA57', yard: '#A8E3EE', fence: '#4C646B' },
    night: { sky: '#1A2B52', bush: '#244A40', lawn: '#2F523D', yard: '#2B5B73', fence: '#7E9EB0' },
  },
  sched: {
    day:   { sky: '#B2CEF8', bush: '#64A346', lawn: '#B9D64D', yard: '#F4EAC0', fence: '#665E4D' },
    night: { sky: '#292757', bush: '#325238', lawn: '#405B35', yard: '#575342', fence: '#9490A3' },
  },
  log: {
    day:   { sky: '#A5B4F5', bush: '#548F58', lawn: '#94C25B', yard: '#DCD6F7', fence: '#585270' },
    night: { sky: '#1E1B4B', bush: '#2A3F4A', lawn: '#32484A', yard: '#3D356B', fence: '#8F8AB8' },
  },
  shop: {
    day:   { sky: '#B4CBF7', bush: '#5E9E45', lawn: '#AED152', yard: '#F8DFD4', fence: '#6E5A58' },
    night: { sky: '#2E224F', bush: '#314D3A', lawn: '#3F593A', yard: '#5C444D', fence: '#9A8896' },
  },
  card: {
    day:   { sky: '#242958', bush: '#2C4E38', lawn: '#3A5934', yard: '#393E75', fence: '#94A3B8' },
    night: { sky: '#181B3E', bush: '#223B2D', lawn: '#2B4229', yard: '#2A2D5C', fence: '#94A3B8' },
  },
  week: {
    day:   { sky: '#242254', bush: '#2C4842', lawn: '#344F40', yard: '#3C326E', fence: '#94A3B8' },
    night: { sky: '#17133B', bush: '#213638', lawn: '#283F38', yard: '#2B2257', fence: '#94A3B8' },
  },
};

function applyWeatherPalette(base, weather, isNight) {
  const p = { ...base };
  if (weather === 'sunset') {
    p.sky = isNight ? '#3B234A' : '#F4A97A';
    p.bush = isNight ? '#35383B' : '#4E7C3A';
    p.lawn = isNight ? '#444A32' : '#B5B848';
  } else if (weather === 'rain') {
    p.sky = isNight ? '#1B223B' : '#8BA4BD';
    p.bush = isNight ? '#243C32' : '#4B7D42';
    p.lawn = isNight ? '#2F4630' : '#89AB4B';
  } else if (weather === 'cloudy') {
    p.sky = isNight ? '#212747' : '#A9C0DE';
  } else if (weather === 'snow') {
    p.sky = isNight ? '#1D294D' : '#BDD6F2';
    p.bush = isNight ? '#3A5263' : '#7AA88C';
    p.lawn = isNight ? '#5C6F82' : '#E2EEF5';
    p.yard = isNight ? '#495B70' : '#F2F7FA';
  }
  return p;
}

const FENCE_WIRE_D = (() => {
  const parts = [];
  for (let i = 0; i < 12; i++) {
    const x = 36 + i * 24;
    parts.push(`M${x} 265L${x + 22} 287M${x + 22} 265L${x} 287`);
    parts.push(`M${x} 611L${x + 22} 633M${x + 22} 611L${x} 633`);
  }
  return parts.join('');
})();

const WeatherOverlay = React.memo(function WeatherOverlay({ weather }) {
  const reducedMotion = useReduceMotion();
  const fall = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if ((weather !== 'rain' && weather !== 'snow') || reducedMotion) {
      fall.setValue(0.5);
      return undefined;
    }
    const dur = weather === 'rain' ? 900 : 2800;
    const a = Animated.loop(
      Animated.timing(fall, { toValue: 1, duration: dur, easing: Easing.linear, useNativeDriver: true }),
    );
    a.start();
    return () => a.stop();
  }, [weather, reducedMotion, fall]);

  if (weather !== 'rain' && weather !== 'snow') return null;

  const ty = fall.interpolate({ inputRange: [0, 1], outputRange: [-40, 40] });
  const drops = [34, 82, 134, 188, 242, 294, 330, 58, 112, 162, 216, 268, 312];

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transform: [{ translateY: ty }] }]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 720" preserveAspectRatio="xMidYMid slice">
        {weather === 'rain'
          ? drops.map((x, i) => {
              const y = ((i * 59) % 620) + 40;
              return (
                <Line
                  key={`r-${i}`}
                  x1={x}
                  y1={y}
                  x2={x - 5}
                  y2={y + 18}
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              );
            })
          : drops.map((x, i) => {
              const y = ((i * 63) % 640) + 30;
              return (
                <Circle
                  key={`s-${i}`}
                  cx={x}
                  cy={y}
                  r={i % 2 === 0 ? 3.2 : 2.2}
                  fill="#FFFFFF"
                  stroke="rgba(43,48,40,0.25)"
                  strokeWidth="0.8"
                />
              );
            })}
      </Svg>
    </Animated.View>
  );
});

const StaticSceneSvg = React.memo(function StaticSceneSvg({ theme, isNight, weather, showFence }) {
  const pal = useMemo(() => {
    const t = THEME_PALETTES[theme] || THEME_PALETTES.home;
    return applyWeatherPalette(isNight ? t.night : t.day, weather, isNight);
  }, [theme, isNight, weather]);

  const cloudFill = weather === 'rain'
    ? (isNight ? '#4A5568' : '#CBD5E1')
    : weather === 'sunset'
      ? '#FFD6B5'
      : isNight
        ? '#454C82'
        : '#FFFFFF';

  const outlineColor = isNight ? '#15182E' : INK;

  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 720"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      <Rect x="0" y="0" width="360" height="235" fill={pal.sky} />

      {weather === 'sunset' && !isNight ? (
        <Circle cx="282" cy="178" r="34" fill="#FDE047" stroke={outlineColor} strokeWidth="1.8" />
      ) : null}

      {isNight ? (
        <G>
          <Path
            d="M294 56 C281 58 273 72 278 86 C283 99 298 104 310 96 C298 98 288 90 287 78 C286 67 291 60 294 56 Z"
            fill="#FEF08A"
            stroke={outlineColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {[[48, 52], [116, 38], [186, 62], [238, 44], [326, 118], [76, 128], [212, 116]].map(([cx, cy], idx) => (
            <Path
              key={`st-${idx}`}
              d={`M${cx} ${cy - 4} L${cx + 1.3} ${cy - 1.3} L${cx + 4} ${cy} L${cx + 1.3} ${cy + 1.3} L${cx} ${cy + 4} L${cx - 1.3} ${cy + 1.3} L${cx - 4} ${cy} L${cx - 1.3} ${cy - 1.3} Z`}
              fill={idx % 2 === 0 ? '#FEF9C3' : '#E0F2FE'}
            />
          ))}
        </G>
      ) : null}

      <G stroke={outlineColor} strokeWidth="1.5" strokeLinejoin="round">
        <Path
          d="M16 124 C16 114 28 110 36 114 C42 103 60 103 65 114 C75 113 82 120 80 128 L18 128 C16 128 16 126 16 124 Z"
          fill={cloudFill}
        />
        <Path
          d="M276 142 C276 134 286 130 294 134 C300 124 318 124 324 134 C334 133 344 139 342 147 L278 147 Z"
          fill={cloudFill}
        />
        {(weather === 'cloudy' || weather === 'rain' || weather === 'snow') ? (
          <>
            <Path
              d="M118 96 C118 86 132 82 142 87 C150 75 172 75 180 87 C192 85 202 93 200 102 L120 102 Z"
              fill={cloudFill}
            />
            <Path
              d="M210 126 C210 118 222 115 230 119 C236 110 254 111 259 120 C268 119 274 125 272 132 L212 132 Z"
              fill={cloudFill}
            />
          </>
        ) : null}
      </G>

      <Path
        d="M-6 238 L-6 212 C8 196 34 196 46 210 C58 192 92 192 106 208 C122 195 152 197 162 212 C178 196 212 196 226 210 C242 192 278 194 292 210 C306 196 336 196 352 210 L366 208 L366 238 Z"
        fill={pal.bush}
        stroke={outlineColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path
        d="M22 217 Q27 212 32 217 M76 213 Q81 208 86 213 M138 218 Q143 213 148 218 M198 214 Q203 209 208 214 M262 215 Q267 210 272 215 M320 218 Q325 213 330 218"
        stroke={outlineColor}
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
        opacity={0.65}
      />

      {weather === 'snow' ? (
        <Path
          d="M2 210 C14 199 32 199 44 210 C58 195 88 195 102 208 C120 198 148 200 158 212 C176 199 208 199 222 210 C240 195 274 197 288 210 C304 199 334 199 350 210"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      ) : null}

      <Rect x="0" y="232" width="360" height="490" fill={pal.lawn} />
      <Path
        d="M0 233 Q60 229 120 233 T240 232 T360 233"
        fill="none"
        stroke={outlineColor}
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {showFence ? (
        <G>
          <Rect x="34" y="286" width="292" height="332" rx="10" fill={pal.yard} stroke={outlineColor} strokeWidth="1.6" />
          <Rect x="32" y="264" width="296" height="24" fill="rgba(255,255,255,0.14)" stroke={outlineColor} strokeWidth="1.6" />
          <Rect x="32" y="610" width="296" height="24" fill="rgba(255,255,255,0.14)" stroke={outlineColor} strokeWidth="1.6" />
          <Path d={FENCE_WIRE_D} stroke={pal.fence} strokeWidth="1.1" fill="none" />
          <Line x1="34" y1="264" x2="34" y2="634" stroke={outlineColor} strokeWidth="1.8" />
          <Line x1="326" y1="264" x2="326" y2="634" stroke={outlineColor} strokeWidth="1.8" />
          {[32, 130, 230, 324].map(px => (
            <G key={`pt-${px}`}>
              <Rect x={px - 3} y="258" width="6" height="32" rx="2" fill="#D8CFB8" stroke={outlineColor} strokeWidth="1.4" />
              <Rect x={px - 3} y="606" width="6" height="32" rx="2" fill="#D8CFB8" stroke={outlineColor} strokeWidth="1.4" />
            </G>
          ))}
        </G>
      ) : null}

      <Path
        d="M12 276 L15 269 M17 276 L18 267 M21 276 L24 270 M336 330 L339 323 M342 330 L343 321 M346 330 L349 324 M10 472 L13 465 M15 472 L16 463 M19 472 L22 466 M338 520 L341 513 M344 520 L345 511 M348 520 L351 514 M98 676 L101 669 M104 676 L105 667 M108 676 L111 670 M248 672 L251 665 M254 672 L255 663 M258 672 L261 666"
        stroke={outlineColor}
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />

      {isNight ? (
        <G>
          {[[18, 320], [344, 290], [16, 560], [342, 460], [64, 676], [296, 668]].map(([fx, fy], i) => (
            <Circle key={`ff-${i}`} cx={fx} cy={fy} r={i % 2 ? 3 : 2.2} fill="#FEF08A" />
          ))}
        </G>
      ) : (
        <G>
          {[
            [18, 314, '#FFFFFF'],
            [342, 378, '#FEF08A'],
            [17, 542, '#FBCFE8'],
            [343, 578, '#FFFFFF'],
            [42, 676, '#FEF08A'],
            [312, 674, '#FBCFE8'],
          ].map(([fx, fy, col], i) => (
            <G key={`fl-${i}`}>
              <Circle cx={fx} cy={fy - 3.5} r="2.6" fill={col} stroke={outlineColor} strokeWidth="0.9" />
              <Circle cx={fx + 3.5} cy={fy} r="2.6" fill={col} stroke={outlineColor} strokeWidth="0.9" />
              <Circle cx={fx} cy={fy + 3.5} r="2.6" fill={col} stroke={outlineColor} strokeWidth="0.9" />
              <Circle cx={fx - 3.5} cy={fy} r="2.6" fill={col} stroke={outlineColor} strokeWidth="0.9" />
              <Circle cx={fx} cy={fy} r="2.1" fill="#FACC15" stroke={outlineColor} strokeWidth="0.8" />
            </G>
          ))}
        </G>
      )}
    </Svg>
  );
});

export default function StorybookBackground({
  theme = 'home',
  mode = 'auto',
  weather = 'clear',
  showFence = true,
  children,
}) {
  const isNight = useMemo(() => {
    if (theme === 'card' || theme === 'week') return true;
    if (mode === 'night') return true;
    if (mode === 'day') return false;
    const h = new Date().getHours();
    return h < 6 || h >= 18;
  }, [theme, mode]);

  return (
    <View style={styles.root}>
      <StaticSceneSvg theme={theme} isNight={isNight} weather={weather} showFence={showFence} />
      <WeatherOverlay weather={weather} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
});