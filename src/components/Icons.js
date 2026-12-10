// Pustaka ikon SVG bersih (gaya Lucide) menggunakan react-native-svg.
// Menggantikan emoji mentah pada UI sesuai prinsip UI/UX Pro Max.
import React from 'react';
import Svg, { Path, Circle, Rect, Line, Polyline } from 'react-native-svg';

export function Icon({ name, size = 18, color = '#18221A', strokeWidth = 2.1 }) {
  const p = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  };

  switch (name) {
    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z" {...p} />
        </Svg>
      );
    case 'bowl':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M4 13h16l-1.5 6.5A2 2 0 0 1 16.55 21h-9.1a2 2 0 0 1-1.95-1.5L4 13z" {...p} />
          <Path d="M7 13c0-2.2 2.2-4 5-4s5 1.8 5 4" {...p} />
          <Circle cx="10" cy="6.5" r="1.2" fill={color} />
          <Circle cx="14.2" cy="5.8" r="1.2" fill={color} />
        </Svg>
      );
    case 'droplet':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3.2C12 3.2 6 10.1 6 14.5a6 6 0 0 0 12 0C18 10.1 12 3.2 12 3.2z" {...p} />
          <Path d="M9.5 15.2a2.5 2.5 0 0 0 2.5 2.3" {...p} />
        </Svg>
      );
    case 'calendar':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3" y="5" width="18" height="16" rx="3" {...p} />
          <Line x1="3" y1="10" x2="21" y2="10" {...p} />
          <Line x1="8" y1="3" x2="8" y2="6.5" {...p} />
          <Line x1="16" y1="3" x2="16" y2="6.5" {...p} />
        </Svg>
      );
    case 'bell':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M18 15v-4a6 6 0 1 0-12 0v4l-2 2.5h16L18 15z" {...p} />
          <Path d="M10 20a2 2 0 0 0 4 0" {...p} />
        </Svg>
      );
    case 'user':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="8" r="3.8" {...p} />
          <Path d="M5 20a7 7 0 0 1 14 0" {...p} />
        </Svg>
      );
    case 'wifi':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M5 12.5a10 10 0 0 1 14 0" {...p} />
          <Path d="M8.5 16a5.5 5.5 0 0 1 7 0" {...p} />
          <Circle cx="12" cy="19.5" r="1.2" fill={color} />
        </Svg>
      );
    case 'wifi-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="3" y1="3" x2="21" y2="21" {...p} />
          <Path d="M8.5 16a5.5 5.5 0 0 1 7 0" {...p} />
          <Circle cx="12" cy="19.5" r="1.2" fill={color} />
        </Svg>
      );
    case 'coin':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...p} />
          <Path d="M12 7.5v9M9.5 10.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.7-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2" {...p} />
        </Svg>
      );
    case 'flame':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3c1.5 3 5 5.2 5 9.5a5 5 0 1 1-10 0c0-2.2 1.2-4.2 2.4-5.5.2 1.6 1 2.5 2 2.5 0-2.5.6-4.5.6-6.5z" {...p} />
        </Svg>
      );
    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 20.5S4.5 15.6 4.5 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8c0 5.8-7.5 10.7-7.5 10.7z" {...p} />
        </Svg>
      );
    case 'card':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="4" y="3" width="16" height="18" rx="3" {...p} />
          <Circle cx="12" cy="10" r="2.8" {...p} />
          <Line x1="8" y1="16.5" x2="16" y2="16.5" {...p} />
        </Svg>
      );
    case 'chart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="5" y1="20" x2="19" y2="20" {...p} />
          <Rect x="6.5" y="12" width="3" height="8" rx="1" {...p} />
          <Rect x="10.5" y="7" width="3" height="13" rx="1" {...p} />
          <Rect x="14.5" y="10" width="3" height="10" rx="1" {...p} />
        </Svg>
      );
    case 'bag':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M5 9h14l-1.2 10.5a2 2 0 0 1-2 1.5H8.2a2 2 0 0 1-2-1.5L5 9z" {...p} />
          <Path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" {...p} />
        </Svg>
      );
    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" {...p} />
          <Polyline points="12 7.5 12 12 15.5 14" {...p} />
        </Svg>
      );
    case 'sliders':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="4" y1="7" x2="20" y2="7" {...p} />
          <Circle cx="9" cy="7" r="2" fill="#fff" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="4" y1="12" x2="20" y2="12" {...p} />
          <Circle cx="15" cy="12" r="2" fill="#fff" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="4" y1="17" x2="20" y2="17" {...p} />
          <Circle cx="11" cy="17" r="2" fill="#fff" stroke={color} strokeWidth={strokeWidth} />
        </Svg>
      );
    case 'share':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 4v11M8 8l4-4 4 4" {...p} />
          <Path d="M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" {...p} />
        </Svg>
      );
    case 'alert':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 4L3.5 19.5h17L12 4z" {...p} />
          <Line x1="12" y1="10" x2="12" y2="14" {...p} />
          <Circle cx="12" cy="17" r="1" fill={color} />
        </Svg>
      );
    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="5 12.5 10 17.5 19 7.5" {...p} />
        </Svg>
      );
    case 'x':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="6" y1="6" x2="18" y2="18" {...p} />
          <Line x1="18" y1="6" x2="6" y2="18" {...p} />
        </Svg>
      );
    case 'plus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="12" y1="5" x2="12" y2="19" {...p} />
          <Line x1="5" y1="12" x2="19" y2="12" {...p} />
        </Svg>
      );
    case 'minus':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Line x1="5" y1="12" x2="19" y2="12" {...p} />
        </Svg>
      );
    case 'chevron-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="15 6 9 12 15 18" {...p} />
        </Svg>
      );
    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polyline points="9 6 15 12 9 18" {...p} />
        </Svg>
      );
    case 'trash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M4 7h16M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" {...p} />
          <Path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7" {...p} />
        </Svg>
      );
    case 'lock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="5" y="11" width="14" height="9.5" rx="2.5" {...p} />
          <Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" {...p} />
        </Svg>
      );
    case 'sparkle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" {...p} />
        </Svg>
      );
    case 'paw':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="7.5" cy="9.5" r="1.8" {...p} />
          <Circle cx="12" cy="7.2" r="1.8" {...p} />
          <Circle cx="16.5" cy="9.5" r="1.8" {...p} />
          <Path d="M8 16.5c0-2.3 1.8-4 4-4s4 1.7 4 4a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 16.5z" {...p} />
        </Svg>
      );
  }
}

export default Icon;
